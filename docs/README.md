# Steel Planner - Production Planning & Forecasting Platform

## Overview

Steel Planner is a comprehensive production planning and forecasting platform designed specifically for metals and building materials factories in the Kingdom of Saudi Arabia.

### Key Features

**Phase 1 (Implemented)**
- **Authentication & RBAC**: JWT-based authentication with role-based access control (Admin, Planner, Procurement, Manager, Executive)
- **Demand Forecasting**: Historical analysis, adjustments, version management, and accuracy tracking
- **MRP (Material Requirements Planning)**: Automated planning runs, shortage detection, pegging tree analysis
- **Capacity Planning**: Load analysis, rebalancing, utilization tracking
- **Production Scheduling**: Gantt-based scheduling with drag-and-drop operations
- **Inventory Management**: Multi-location tracking, transfers, aging analysis
- **Analytics & Dashboards**: Real-time KPIs, GraphQL API for reporting

**Phase 2 (Stub Endpoints)**
- Procurement management
- Quality management
- Costing & cost rollups
- AI-powered forecasting (Python sidecar)

**Phase 3 (Stub Endpoints)**
- Integrated optimizer (MRP + Capacity)
- IoT integration for real-time work center health
- Network planning for multi-plant optimization
- Executive BI with semantic layer

## Architecture

### Technology Stack

**Backend**
- NestJS (Node.js/TypeScript)
- TypeORM with Oracle database
- GraphQL + REST APIs
- JWT authentication
- Prometheus metrics
- Winston structured logging

**Frontend**
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS + shadcn/ui
- Framer Motion animations
- next-intl (Arabic/English i18n)
- React Query for data fetching

**Infrastructure**
- Nginx (reverse proxy, SSL/TLS termination)
- Systemd service management
- Prometheus + Grafana monitoring
- ELK stack logging
- Let's Encrypt SSL certificates

### Directory Structure

```
steel-planner-vision/
├── backend/                 # NestJS backend API
│   ├── src/
│   │   ├── auth/           # Authentication module
│   │   ├── forecasting/    # Forecasting module
│   │   ├── mrp/            # MRP module
│   │   ├── capacity/       # Capacity module
│   │   ├── scheduling/     # Scheduling module
│   │   ├── inventory/      # Inventory module
│   │   ├── analytics/      # Analytics module
│   │   ├── common/         # Shared utilities
│   │   └── database/       # TypeORM entities
│   └── package.json
├── frontend/               # Next.js frontend
│   ├── src/
│   │   ├── app/           # Next.js 14 app directory
│   │   ├── components/    # React components
│   │   ├── lib/           # Utilities and API client
│   │   └── messages/      # i18n translations
│   └── package.json
├── infrastructure/         # Deployment configs
│   ├── nginx/             # Nginx configurations
│   ├── systemd/           # Systemd service files
│   ├── monitoring/        # Prometheus configs
│   └── logging/           # ELK configurations
└── docs/                  # Documentation
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm 9+
- Oracle Database 19c or higher
- Redis (for session management)
- Nginx (for production)

### Development Setup

1. **Clone the repository**
```bash
git clone https://github.com/your-org/steel-planner-vision.git
cd steel-planner-vision
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**

Backend (.env):
```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your Oracle DB credentials
```

Frontend (.env.local):
```bash
cp frontend/.env.example frontend/.env.local
```

4. **Run database migrations**
```bash
cd backend
npm run migration:run
```

5. **Start development servers**
```bash
# From project root
npm run dev

# Or separately:
npm run dev:backend   # Backend on port 3001
npm run dev:frontend  # Frontend on port 3000
```

### Production Deployment

See [Deployment Guide](./runbooks/deployment.md) for complete production deployment instructions.

## API Documentation

Once the backend is running, access Swagger documentation at:
- http://localhost:3001/api/docs

## Security

- HTTPS-only with HSTS enabled
- JWT access tokens (15 min expiry) + refresh tokens (7 days)
- Role-based access control enforced on all routes
- Rate limiting on authentication and heavy endpoints
- Secure cookie handling (httpOnly, sameSite)
- Input validation with class-validator
- SQL injection protection via TypeORM parameterized queries

## Monitoring & Logging

- **Health checks**: `/health`, `/health/ready`, `/health/live`
- **Metrics**: `/metrics` (Prometheus format)
- **Structured logging**: JSON format with trace IDs
- **Alerts**: Prometheus Alertmanager for critical issues

## Internationalization

The application supports:
- English (en) - LTR
- Arabic (ar) - RTL

Locale switching is available in the header. All text is externalized in message bundles.

## Accessibility

- WCAG 2.2 AA compliant
- Keyboard navigation support
- ARIA roles on interactive elements
- High contrast mode (AAA ratio)

## License

Proprietary - All Rights Reserved

## Support

For issues and questions:
- Technical issues: See runbooks in `docs/runbooks/`
- Feature requests: Contact the development team
