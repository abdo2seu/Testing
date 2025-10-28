import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class AnalyticsService {
  async getKpis() {
    // Placeholder: Query from materialized views
    // SELECT * FROM MV_KPI_SUMMARY

    return {
      forecastAccuracy: {
        value: 85.5,
        trend: 2.3,
        unit: '%',
      },
      wcUtilization: {
        value: 78.2,
        trend: -1.5,
        unit: '%',
      },
      shortages: {
        value: 12,
        trend: -3,
        unit: 'items',
      },
      lateOrders: {
        value: 8,
        trend: 1,
        unit: 'orders',
      },
      inventoryAging: {
        over90Days: 145,
        value: 2.3,
        trend: -0.5,
        unit: 'M SAR',
      },
    };
  }

  async getDashboardData() {
    // Combine multiple KPIs for dashboard
    const kpis = await this.getKpis();

    return {
      kpis,
      lastUpdated: new Date(),
    };
  }
}
