# Backup and Restore Runbook

## Database Backup Strategy

### Oracle RMAN Backup Configuration

#### Daily Incremental Backups

```bash
#!/bin/bash
# /opt/steel-planner/scripts/backup-daily.sh

export ORACLE_HOME=/u01/app/oracle/product/19.0.0/dbhome_1
export ORACLE_SID=ORCL
export PATH=$ORACLE_HOME/bin:$PATH

BACKUP_DIR=/backup/steel-planner/daily
DATE=$(date +%Y%m%d)

# Create backup directory
mkdir -p $BACKUP_DIR/$DATE

# Run RMAN backup
$ORACLE_HOME/bin/rman << EOF
connect target /
run {
  allocate channel d1 type disk format '$BACKUP_DIR/$DATE/inc_%U';
  backup incremental level 1 database plus archivelog;
  delete noprompt obsolete;
  release channel d1;
}
exit;
EOF

# Log result
if [ $? -eq 0 ]; then
  echo "$(date): Daily backup completed successfully" >> /var/log/steel-planner/backup.log
else
  echo "$(date): Daily backup FAILED" >> /var/log/steel-planner/backup.log
  exit 1
fi

# Cleanup old backups (keep 7 days)
find $BACKUP_DIR -type d -mtime +7 -exec rm -rf {} \;
```

#### Weekly Full Backups

```bash
#!/bin/bash
# /opt/steel-planner/scripts/backup-weekly.sh

export ORACLE_HOME=/u01/app/oracle/product/19.0.0/dbhome_1
export ORACLE_SID=ORCL
export PATH=$ORACLE_HOME/bin:$PATH

BACKUP_DIR=/backup/steel-planner/weekly
DATE=$(date +%Y%m%d)

mkdir -p $BACKUP_DIR/$DATE

$ORACLE_HOME/bin/rman << EOF
connect target /
run {
  allocate channel d1 type disk format '$BACKUP_DIR/$DATE/full_%U';
  backup full database plus archivelog;
  delete noprompt obsolete;
  release channel d1;
}
exit;
EOF

if [ $? -eq 0 ]; then
  echo "$(date): Weekly backup completed successfully" >> /var/log/steel-planner/backup.log
else
  echo "$(date): Weekly backup FAILED" >> /var/log/steel-planner/backup.log
  exit 1
fi

# Keep 4 weeks of weekly backups
find $BACKUP_DIR -type d -mtime +28 -exec rm -rf {} \;
```

#### Schedule Backups (Cron)

```bash
# Add to crontab for oracle user
sudo -u oracle crontab -e

# Daily incremental at 2 AM
0 2 * * * /opt/steel-planner/scripts/backup-daily.sh

# Weekly full on Sunday at 1 AM
0 1 * * 0 /opt/steel-planner/scripts/backup-weekly.sh
```

### Offsite Backup to S3-Compatible Storage

```bash
#!/bin/bash
# /opt/steel-planner/scripts/backup-offsite.sh

AWS_ACCESS_KEY_ID="your-access-key"
AWS_SECRET_ACCESS_KEY="your-secret-key"
S3_ENDPOINT="https://s3.example.com"
S3_BUCKET="steel-planner-backups"

BACKUP_SOURCE="/backup/steel-planner"
DATE=$(date +%Y%m%d)

# Sync to S3 using AWS CLI or rclone
aws s3 sync $BACKUP_SOURCE s3://$S3_BUCKET/ \
  --endpoint-url=$S3_ENDPOINT \
  --region=us-east-1 \
  --exclude "*" \
  --include "weekly/*" \
  --include "monthly/*"

if [ $? -eq 0 ]; then
  echo "$(date): Offsite backup completed" >> /var/log/steel-planner/backup.log
else
  echo "$(date): Offsite backup FAILED" >> /var/log/steel-planner/backup.log
  exit 1
fi
```

## Restore Procedures

### Full Database Restore

```bash
#!/bin/bash
# /opt/steel-planner/scripts/restore-database.sh

export ORACLE_HOME=/u01/app/oracle/product/19.0.0/dbhome_1
export ORACLE_SID=ORCL
export PATH=$ORACLE_HOME/bin:$PATH

BACKUP_DATE=$1  # Format: YYYYMMDD

if [ -z "$BACKUP_DATE" ]; then
  echo "Usage: $0 YYYYMMDD"
  exit 1
fi

BACKUP_DIR=/backup/steel-planner/weekly/$BACKUP_DATE

if [ ! -d "$BACKUP_DIR" ]; then
  echo "Backup directory not found: $BACKUP_DIR"
  exit 1
fi

# Shutdown database
sqlplus / as sysdba << EOF
shutdown immediate;
startup mount;
exit;
EOF

# Restore from RMAN
$ORACLE_HOME/bin/rman << EOF
connect target /
run {
  allocate channel d1 type disk;
  restore database;
  recover database;
  release channel d1;
}
alter database open resetlogs;
exit;
EOF

if [ $? -eq 0 ]; then
  echo "$(date): Database restore completed successfully" >> /var/log/steel-planner/restore.log
else
  echo "$(date): Database restore FAILED" >> /var/log/steel-planner/restore.log
  exit 1
fi
```

### Point-in-Time Recovery

```bash
#!/bin/bash
# Restore to specific timestamp

export ORACLE_HOME=/u01/app/oracle/product/19.0.0/dbhome_1
export ORACLE_SID=ORCL

TARGET_TIME=$1  # Format: "2024-01-15 14:30:00"

if [ -z "$TARGET_TIME" ]; then
  echo "Usage: $0 'YYYY-MM-DD HH:MM:SS'"
  exit 1
fi

sqlplus / as sysdba << EOF
shutdown immediate;
startup mount;
exit;
EOF

$ORACLE_HOME/bin/rman << EOF
connect target /
run {
  set until time "to_date('$TARGET_TIME', 'YYYY-MM-DD HH24:MI:SS')";
  restore database;
  recover database;
}
alter database open resetlogs;
exit;
EOF
```

### Restore Testing (Monthly)

Perform monthly restore tests to verify backup integrity:

```bash
#!/bin/bash
# /opt/steel-planner/scripts/test-restore.sh

# 1. Restore to test instance
# 2. Verify data integrity
# 3. Run smoke tests
# 4. Document results

TEST_INSTANCE=ORCL_TEST
LATEST_BACKUP=$(ls -td /backup/steel-planner/weekly/* | head -1)

echo "Testing restore from: $LATEST_BACKUP"

# Restore to test instance
# ... (similar to restore-database.sh but for test instance)

# Run verification queries
sqlplus steel_planner/password@$TEST_INSTANCE << EOF
-- Count records in key tables
SELECT 'USERS', COUNT(*) FROM USERS;
SELECT 'FORECAST_VERSIONS', COUNT(*) FROM FORECAST_VERSIONS;
SELECT 'MRP_RUNS', COUNT(*) FROM MRP_RUNS;
SELECT 'OPERATIONS', COUNT(*) FROM OPERATIONS;
SELECT 'INVENTORY', COUNT(*) FROM INVENTORY;
exit;
EOF

# Document results
echo "$(date): Restore test completed. Backup from $LATEST_BACKUP is valid." >> /var/log/steel-planner/restore-tests.log
```

## Application Data Export/Import

### Export Configuration Data

```bash
#!/bin/bash
# Export key configuration tables

EXPORT_DIR=/backup/steel-planner/exports/$(date +%Y%m%d)
mkdir -p $EXPORT_DIR

sqlplus steel_planner/password << EOF
SET HEADING OFF
SET FEEDBACK OFF
SET PAGESIZE 0
SPOOL $EXPORT_DIR/users.csv
SELECT * FROM USERS;
SPOOL OFF
SPOOL $EXPORT_DIR/work_centers.csv
SELECT * FROM WORK_CENTERS;
SPOOL OFF
exit;
EOF

# Compress exports
tar -czf $EXPORT_DIR.tar.gz $EXPORT_DIR
rm -rf $EXPORT_DIR
```

## Disaster Recovery Plan

### Recovery Time Objective (RTO): 4 hours
### Recovery Point Objective (RPO): 24 hours

### DR Steps

1. **Declare Disaster**
   - Confirm primary system is unrecoverable
   - Activate DR plan
   - Notify stakeholders

2. **Restore Database**
   ```bash
   # From latest offsite backup
   aws s3 sync s3://steel-planner-backups/weekly/ /backup/restore/
   # Run restore script
   /opt/steel-planner/scripts/restore-database.sh YYYYMMDD
   ```

3. **Deploy Application**
   ```bash
   # Follow deployment runbook
   # Verify all services start
   systemctl status steel-planner-backend
   systemctl status steel-planner-frontend
   ```

4. **Verify Data Integrity**
   - Run data validation queries
   - Check recent transactions
   - Verify user access

5. **Update DNS** (if failing over to DR site)
   - Point domain to DR IP
   - Wait for TTL propagation
   - Verify accessibility

6. **Resume Operations**
   - Notify users system is restored
   - Monitor closely for 24 hours
   - Document incident

## Backup Monitoring

Set up alerts for backup failures:

```yaml
# Add to Prometheus alerts
- alert: BackupFailed
  expr: time() - last_backup_timestamp_seconds > 86400*2
  labels:
    severity: critical
  annotations:
    summary: "Database backup has not run successfully in 48 hours"
```

Monitor backup disk space:

```bash
# Check backup disk usage
df -h /backup/steel-planner
```
