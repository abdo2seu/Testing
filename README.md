# Steel Planner - Production Planning & Forecasting Platform

A comprehensive, production-grade planning and forecasting platform for metals and building materials factories in the Kingdom of Saudi Arabia.

## Overview

Steel Planner is an enterprise application providing end-to-end production planning capabilities including demand forecasting, MRP, capacity planning, scheduling, and inventory management. Built with modern technologies and designed for scalability, security, and maintainability.

## Architecture

This is a **monorepo** containing:
- **Backend**: NestJS REST + GraphQL API with Oracle database integration
- **Frontend**: Next.js 14 application with full i18n support (Arabic/English)
- **Infrastructure**: Production-ready deployment configurations

## Quick Start

### Prerequisites
- Node.js 18+ and npm 9+
- Oracle Database 19c+ (for production)
- Redis (for sessions)

### Development Setup

```bash
# Install all dependencies
npm install

# Start both backend and frontend in development mode
npm run dev

# Or run separately:
npm run dev:backend   # Backend API on port 3001
npm run dev:frontend  # Frontend on port 3000
```

### Environment Configuration

1. **Backend**: Copy `backend/.env.example` to `backend/.env` and configure Oracle DB credentials
2. **Frontend**: Copy `frontend/.env.example` to `frontend/.env.local`

### Build for Production

```bash
npm run build
```

## Technology Stack

**Backend**
- NestJS (Node.js/TypeScript framework)
- TypeORM + Oracle database
- JWT authentication with refresh tokens
- GraphQL + REST APIs
- Swagger API documentation
- Prometheus metrics
- Winston structured logging

**Frontend**
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS + shadcn/ui components
- Framer Motion for animations
- next-intl for internationalization (Arabic/English with RTL)
- React Query for data fetching
- Zustand for state management

**Infrastructure**
- Nginx (reverse proxy, SSL termination)
- Systemd service management
- Prometheus + Grafana monitoring
- ELK stack for logging
- Let's Encrypt SSL certificates
- GitHub Actions CI/CD

## Features

### Phase 1 (Fully Implemented)
- ✅ **Authentication & Authorization**: JWT-based auth with RBAC (5 roles)
- ✅ **Demand Forecasting**: Statistical models, adjustments, version management, accuracy tracking
- ✅ **MRP**: Automated planning runs, shortage detection, pegging analysis
- ✅ **Capacity Planning**: Load analysis by work center, rebalancing
- ✅ **Production Scheduling**: Operations scheduling with validations
- ✅ **Inventory Management**: Multi-location tracking, transfers, aging analysis
- ✅ **Analytics**: Real-time KPIs, GraphQL API, dashboard

### Phase 2 & 3 (Stub Endpoints)
- 🔜 Procurement management
- 🔜 Quality management
- 🔜 Costing & cost rollups
- 🔜 AI-powered forecasting (Python sidecar)
- 🔜 Integrated optimizer
- 🔜 IoT integration
- 🔜 Network planning

## Documentation

Comprehensive documentation is available in the `docs/` directory:
- **[Main Documentation](./docs/README.md)**: Full system overview
- **[Deployment Guide](./docs/runbooks/deployment.md)**: Production deployment steps
- **[Backup & Restore](./docs/runbooks/backup-restore.md)**: Database backup procedures
- **[MRP Weekly Run](./docs/runbooks/mrp-weekly-run.md)**: Operational procedures

## API Documentation

Once running, access interactive API documentation:
- Swagger UI: http://localhost:3001/api/docs
- GraphQL Playground: http://localhost:3001/graphql

## Project Structure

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
│   │   ├── analytics/      # Analytics + GraphQL
│   │   └── database/       # TypeORM entities
│   └── package.json
├── frontend/               # Next.js frontend
│   ├── src/
│   │   ├── app/           # Next.js app directory
│   │   ├── components/    # React components
│   │   ├── lib/           # Utilities
│   │   └── messages/      # i18n translations
│   └── package.json
├── infrastructure/         # Production configs
│   ├── nginx/             # Nginx configurations
│   ├── systemd/           # Service definitions
│   ├── monitoring/        # Prometheus setup
│   └── logging/           # ELK configurations
└── docs/                  # Documentation
```

## Security

- HTTPS-only with HSTS
- JWT access tokens (15 min) + refresh tokens (7 days)
- Role-based access control on all routes
- Rate limiting on sensitive endpoints
- Secure session management
- Input validation & sanitization
- SQL injection protection via ORM

## Monitoring & Observability

- Health endpoints: `/health`, `/health/ready`, `/health/live`
- Prometheus metrics: `/metrics`
- Structured JSON logging with trace IDs
- Grafana dashboards (config in `infrastructure/monitoring/`)
- Alerting for critical failures

## Internationalization

Full support for:
- **English** (en) - Left-to-Right
- **Arabic** (ar) - Right-to-Left

Toggle language in the application header.

## License

Proprietary - All Rights Reserved

## Support

For questions and support:
- Review documentation in `docs/`
- Check runbooks for operational procedures
- Contact the development team
