import { Resolver, Query } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AnalyticsService } from './analytics.service';

@Resolver()
@UseGuards(AuthGuard('jwt'))
export class AnalyticsResolver {
  constructor(private analyticsService: AnalyticsService) {}

  @Query(() => String)
  async kpis() {
    const kpis = await this.analyticsService.getKpis();
    return JSON.stringify(kpis);
  }

  @Query(() => String)
  async dashboardData() {
    const data = await this.analyticsService.getDashboardData();
    return JSON.stringify(data);
  }
}
