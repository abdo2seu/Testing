# MRP Weekly Run Procedure

## Overview

This runbook describes the weekly Material Requirements Planning (MRP) execution process. The MRP run generates planned orders based on demand forecasts, sales orders, and current inventory.

## Schedule

- **Frequency**: Weekly, every Sunday
- **Time**: 11:00 PM (after forecast publication)
- **Duration**: Approximately 30-60 minutes
- **Owner**: Planning Team

## Prerequisites

1. **Published Forecast**: Current week's forecast must be published
2. **Data Validation**: All master data (BOMs, routings, lead times) up to date
3. **System Resources**: Database and application servers healthy
4. **Backup**: Daily backup completed successfully

## Pre-Run Checklist

```bash
# 1. Verify forecast is published
curl -H "Authorization: Bearer $TOKEN" \
  https://steel-planner.example.com/api/v1/forecast/versions?status=PUBLISHED

# 2. Check system health
curl https://steel-planner.example.com/health

# 3. Verify database connectivity
sqlplus steel_planner/password@ORCL << EOF
SELECT 'Database OK' FROM DUAL;
EOF

# 4. Check disk space
df -h /opt/steel-planner

# 5. Review recent MRP runs for issues
curl -H "Authorization: Bearer $TOKEN" \
  https://steel-planner.example.com/api/v1/mrp/results/latest
```

## Run Procedure

### Step 1: Initiate MRP Run

```bash
# Via API
curl -X POST https://steel-planner.example.com/api/v1/mrp/run \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "runName": "Weekly MRP - Week 'WEEK_NUMBER'",
    "forecastVersionId": "'FORECAST_VERSION_ID'",
    "horizonDays": 90,
    "includeSO": true,
    "includeProjects": false,
    "regenMode": false
  }'
```

Or via UI:
1. Navigate to MRP → Run Wizard
2. Select published forecast version
3. Set parameters:
   - Horizon: 90 days
   - Include SO: Yes
   - Include Projects: No
   - Regenerate: No (net change)
4. Click "Run MRP"

### Step 2: Monitor Execution

```bash
# Check run status
RUN_ID="..."  # From step 1 response

while true; do
  STATUS=$(curl -s -H "Authorization: Bearer $TOKEN" \
    https://steel-planner.example.com/api/v1/mrp/results/$RUN_ID \
    | jq -r '.run.status')

  echo "$(date): MRP Status: $STATUS"

  if [ "$STATUS" == "COMPLETED" ] || [ "$STATUS" == "FAILED" ]; then
    break
  fi

  sleep 60  # Check every minute
done

# Check logs
sudo journalctl -u steel-planner-backend -f | grep "MRP"
```

### Step 3: Review Results

```bash
# Get results summary
curl -H "Authorization: Bearer $TOKEN" \
  https://steel-planner.example.com/api/v1/mrp/results/$RUN_ID \
  | jq '.summary'

# Expected output:
# {
#   "totalOrders": 1500,
#   "shortages": 12,
#   "lateSupplies": 5
# }
```

### Step 4: Review Exceptions

```bash
# Get exceptions list
curl -H "Authorization: Bearer $TOKEN" \
  https://steel-planner.example.com/api/v1/mrp/exceptions/$RUN_ID \
  > mrp-exceptions-$(date +%Y%m%d).json

# Critical exceptions to review:
# - Material shortages
# - Late supplier deliveries
# - Capacity constraints
```

Or via UI:
1. Navigate to MRP → Results
2. Select latest run
3. Click "Exceptions" tab
4. Filter by:
   - Shortages
   - Late supplies
   - Expedites

### Step 5: Generate Reports

```bash
# Export planned orders
curl -H "Authorization: Bearer $TOKEN" \
  https://steel-planner.example.com/api/v1/mrp/results/$RUN_ID \
  | jq '.plannedOrders' \
  > planned-orders-$(date +%Y%m%d).json

# Create Excel report (via UI or custom script)
# - Planned purchase orders (by supplier)
# - Planned production orders (by work center)
# - Exception summary (by category)
```

### Step 6: Communication

Send MRP results to stakeholders:

**To: Procurement Team**
- Planned purchase orders for next 90 days
- Material shortages requiring expedite
- Supplier delivery issues

**To: Production Managers**
- Planned production orders by work center
- Capacity utilization forecast
- Material availability status

**To: Executive Team**
- Summary dashboard (exceptions count, trends)
- Critical shortages impacting deliveries
- Recommendations

## Post-Run Actions

### 1. Address Critical Shortages

```sql
-- Query critical shortages (via database or API)
SELECT
  item_id,
  plant_id,
  due_date,
  quantity
FROM planned_orders
WHERE run_id = '...'
  AND is_shortage = 1
  AND due_date < SYSDATE + 14  -- Next 2 weeks
ORDER BY due_date;
```

Actions:
- Contact suppliers for expedites
- Review alternate materials
- Adjust production schedule if needed

### 2. Capacity Rebalancing

If capacity constraints detected:
1. Navigate to Capacity → Load Overview
2. Review overloaded work centers
3. Run rebalancing:
   ```bash
   curl -X POST https://steel-planner.example.com/api/v1/capacity/rebalance \
     -H "Authorization: Bearer $TOKEN" \
     -d '{
       "plantId": "PLANT-001",
       "rules": [{"wcId": "WC-101", "action": "level"}]
     }'
   ```

### 3. Firm Planned Orders

Convert near-term planned orders to firm orders:

```sql
-- Typically done via custom procedure or UI
UPDATE planned_orders
SET status = 'FIRM'
WHERE run_id = '...'
  AND due_date < SYSDATE + 7  -- Next week
  AND is_shortage = 0;
```

### 4. Archive Old Runs

```sql
-- Archive MRP runs older than 90 days
CALL pkg_mrp.archive_old_runs(p_days_old => 90);
```

## Troubleshooting

### MRP Run Fails to Start

**Symptom**: Run status stays "PENDING" or immediately fails

**Diagnosis**:
```bash
# Check backend logs
sudo journalctl -u steel-planner-backend -n 200 | grep ERROR

# Verify database connection
sqlplus steel_planner/password@ORCL << EOF
SELECT 'OK' FROM DUAL;
EOF

# Check for locks
SELECT * FROM v$locked_object;
```

**Resolution**:
- Clear database locks if present
- Restart backend service if needed: `sudo systemctl restart steel-planner-backend`
- Re-run MRP

### Excessive Runtime

**Symptom**: MRP run taking >2 hours

**Diagnosis**:
```sql
-- Check for missing indexes
SELECT * FROM user_indexes WHERE status != 'VALID';

-- Check for table statistics
SELECT table_name, last_analyzed
FROM user_tables
WHERE table_name IN ('FORECAST_DETAILS', 'INVENTORY', 'BOM');
```

**Resolution**:
- Rebuild indexes if needed
- Update table statistics: `EXEC DBMS_STATS.GATHER_SCHEMA_STATS('STEEL_PLANNER');`
- Consider partitioning large tables

### Unexpected Shortages

**Symptom**: Many shortages not matching forecast

**Diagnosis**:
- Verify forecast version is correct
- Check for recent inventory transactions
- Review supplier lead times
- Check for BOM changes

**Resolution**:
- Re-publish forecast if errors found
- Update master data
- Re-run MRP with corrected data

## Metrics & KPIs

Track MRP performance:

| Metric | Target | Actual |
|--------|--------|--------|
| Runtime | < 60 min | ___ |
| Shortage Count | < 20 | ___ |
| Late Orders | < 10 | ___ |
| Plan Accuracy | > 95% | ___ |

## Escalation

**Level 1**: Planning Team Lead
**Level 2**: IT Support
**Level 3**: Application Development Team

Critical issues requiring immediate escalation:
- MRP run failure for >2 hours
- Database corruption
- >100 critical shortages
- System unavailable during business hours
