import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { AnalyticsService } from './analytics.service';
import { Roles, UserRole } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('analytics')
@Controller('analytics')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@ApiBearerAuth()
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('kpis')
  @Roles(UserRole.PLANNER, UserRole.MANAGER, UserRole.EXECUTIVE)
  @ApiOperation({ summary: 'Get KPI summary' })
  @ApiResponse({ status: 200, description: 'KPIs retrieved' })
  getKpis() {
    return this.analyticsService.getKpis();
  }

  @Get('dashboard')
  @Roles(UserRole.PLANNER, UserRole.MANAGER, UserRole.EXECUTIVE)
  @ApiOperation({ summary: 'Get dashboard data' })
  @ApiResponse({ status: 200, description: 'Dashboard data retrieved' })
  getDashboard() {
    return this.analyticsService.getDashboardData();
  }
}
