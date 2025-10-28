# Deployment Runbook

## Production Deployment Guide

This runbook covers the complete deployment process for Steel Planner to a production server.

### Prerequisites

- Ubuntu 22.04 LTS server
- Root or sudo access
- Domain name configured (e.g., steel-planner.example.com)
- Oracle Database 19c accessible

### 1. Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install Nginx
sudo apt install -y nginx

# Install certbot for Let's Encrypt
sudo apt install -y certbot python3-certbot-nginx

# Install Prometheus and exporters
sudo apt install -y prometheus node-exporter

# Install Filebeat (for ELK logging)
wget -qO - https://artifacts.elastic.co/GPG-KEY-elasticsearch | sudo apt-key add -
echo "deb https://artifacts.elastic.co/packages/8.x/apt stable main" | sudo tee /etc/apt/sources.list.d/elastic-8.x.list
sudo apt update && sudo apt install -y filebeat
```

### 2. Application User Setup

```bash
# Create application user
sudo useradd -m -s /bin/bash steel-planner

# Create application directories
sudo mkdir -p /opt/steel-planner/{backend,frontend}
sudo mkdir -p /var/log/steel-planner/{backend,frontend}
sudo mkdir -p /etc/steel-planner

# Set ownership
sudo chown -R steel-planner:steel-planner /opt/steel-planner
sudo chown -R steel-planner:steel-planner /var/log/steel-planner
```

### 3. Deploy Application Code

```bash
# Clone repository (as steel-planner user)
sudo -u steel-planner git clone https://github.com/your-org/steel-planner-vision.git /opt/steel-planner/repo

# Backend deployment
cd /opt/steel-planner/repo/backend
sudo -u steel-planner npm ci --production
sudo -u steel-planner npm run build
sudo cp -r dist/* /opt/steel-planner/backend/
sudo cp package*.json /opt/steel-planner/backend/
cd /opt/steel-planner/backend
sudo -u steel-planner npm ci --production

# Frontend deployment
cd /opt/steel-planner/repo/frontend
sudo -u steel-planner npm ci --production
sudo -u steel-planner npm run build
sudo cp -r .next/* /opt/steel-planner/frontend/.next/
sudo cp -r public /opt/steel-planner/frontend/
sudo cp package*.json /opt/steel-planner/frontend/
cd /opt/steel-planner/frontend
sudo -u steel-planner npm ci --production
```

### 4. Configure Environment Variables

```bash
# Backend environment
sudo tee /etc/steel-planner/backend.env << EOF
NODE_ENV=production
PORT=3001
API_PREFIX=api/v1

JWT_SECRET=$(openssl rand -base64 32)
JWT_REFRESH_SECRET=$(openssl rand -base64 32)
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d

DB_TYPE=oracle
DB_HOST=your-oracle-host
DB_PORT=1521
DB_SERVICE_NAME=ORCL
DB_USERNAME=steel_planner
DB_PASSWORD=your-secure-password
DB_POOL_MIN=2
DB_POOL_MAX=10

REDIS_HOST=localhost
REDIS_PORT=6379

LOG_LEVEL=info
LOG_FILE_PATH=/var/log/steel-planner/backend

CORS_ORIGIN=https://steel-planner.example.com
EOF

# Frontend environment
sudo tee /etc/steel-planner/frontend.env << EOF
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://steel-planner.example.com/api/v1
NEXT_PUBLIC_APP_NAME=Steel Planner
NEXT_PUBLIC_DEFAULT_LOCALE=en
EOF

# Secure environment files
sudo chmod 600 /etc/steel-planner/*.env
sudo chown steel-planner:steel-planner /etc/steel-planner/*.env
```

### 5. Run Database Migrations

```bash
cd /opt/steel-planner/backend
sudo -u steel-planner npm run migration:run
```

### 6. Install Systemd Services

```bash
# Copy service files
sudo cp /opt/steel-planner/repo/infrastructure/systemd/*.service /etc/systemd/system/

# Reload systemd
sudo systemctl daemon-reload

# Enable services
sudo systemctl enable steel-planner-backend
sudo systemctl enable steel-planner-frontend

# Start services
sudo systemctl start steel-planner-backend
sudo systemctl start steel-planner-frontend

# Check status
sudo systemctl status steel-planner-backend
sudo systemctl status steel-planner-frontend
```

### 7. Configure Nginx

```bash
# Copy Nginx configuration
sudo cp /opt/steel-planner/repo/infrastructure/nginx/steel-planner.conf /etc/nginx/sites-available/

# Update server_name in the config
sudo sed -i 's/steel-planner.example.com/your-actual-domain.com/g' /etc/nginx/sites-available/steel-planner.conf

# Enable site
sudo ln -s /etc/nginx/sites-available/steel-planner.conf /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

### 8. Obtain SSL Certificate

```bash
# Obtain Let's Encrypt certificate
sudo certbot --nginx -d your-actual-domain.com

# Test auto-renewal
sudo certbot renew --dry-run

# Setup auto-renewal cron job
sudo crontab -e
# Add: 0 0 * * * /usr/bin/certbot renew --quiet
```

### 9. Configure Monitoring

```bash
# Copy Prometheus configuration
sudo cp /opt/steel-planner/repo/infrastructure/monitoring/prometheus.yml /etc/prometheus/
sudo cp /opt/steel-planner/repo/infrastructure/monitoring/alerts.yml /etc/prometheus/

# Restart Prometheus
sudo systemctl restart prometheus

# Enable exporters
sudo systemctl enable node-exporter
sudo systemctl start node-exporter
```

### 10. Configure Logging

```bash
# Copy Filebeat configuration
sudo cp /opt/steel-planner/repo/infrastructure/logging/filebeat.yml /etc/filebeat/

# Update Logstash host if needed
sudo nano /etc/filebeat/filebeat.yml

# Restart Filebeat
sudo systemctl restart filebeat
```

### 11. Verification

```bash
# Check all services are running
sudo systemctl status steel-planner-backend
sudo systemctl status steel-planner-frontend
sudo systemctl status nginx
sudo systemctl status prometheus

# Check application health
curl https://your-domain.com/health

# Check logs
sudo journalctl -u steel-planner-backend -f
sudo journalctl -u steel-planner-frontend -f
```

### 12. Post-Deployment Tasks

1. **Create admin user** via backend API or database script
2. **Configure backup jobs** (see backup-restore.md)
3. **Setup Grafana dashboards** for metrics visualization
4. **Configure Alertmanager** for critical alerts
5. **Test all critical user flows**
6. **Document any environment-specific configurations**

## Rolling Updates

For zero-downtime updates:

```bash
# Pull latest code
cd /opt/steel-planner/repo
git pull origin main

# Update backend (Blue-Green style)
cd backend
npm ci --production
npm run build
npm run migration:run
sudo systemctl restart steel-planner-backend

# Update frontend
cd ../frontend
npm ci --production
npm run build
sudo systemctl restart steel-planner-frontend

# Reload Nginx
sudo nginx -t && sudo systemctl reload nginx
```

## Rollback Procedure

```bash
# Revert to previous commit
cd /opt/steel-planner/repo
git revert HEAD
# Or: git checkout <previous-commit-hash>

# Rebuild and restart
# Follow deployment steps 3-6

# Revert database migrations if needed
cd /opt/steel-planner/backend
npm run migration:revert
```

## Troubleshooting

### Backend won't start
```bash
# Check logs
sudo journalctl -u steel-planner-backend -n 100

# Check database connectivity
cd /opt/steel-planner/backend
node -e "require('./dist/main.js')"

# Verify environment
sudo -u steel-planner env | grep DB_
```

### Frontend errors
```bash
# Check logs
sudo journalctl -u steel-planner-frontend -n 100

# Rebuild
cd /opt/steel-planner/frontend
npm run build
```

### SSL issues
```bash
# Renew certificate manually
sudo certbot renew --force-renewal

# Check certificate expiry
sudo certbot certificates
```
