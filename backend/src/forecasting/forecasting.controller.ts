import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { ForecastingService } from './forecasting.service';
import { Roles, UserRole } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../database/entities/user.entity';
import {
  CreateVersionDto,
  GenerateForecastDto,
  AdjustForecastDto,
  ForecastAccuracyQuery,
} from './dto/forecast.dto';

@ApiTags('forecasting')
@Controller('forecast')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@ApiBearerAuth()
export class ForecastingController {
  constructor(private readonly forecastingService: ForecastingService) {}

  @Get('versions')
  @Roles(UserRole.PLANNER, UserRole.MANAGER, UserRole.EXECUTIVE)
  @ApiOperation({ summary: 'Get all forecast versions' })
  @ApiResponse({ status: 200, description: 'Versions retrieved' })
  getVersions(@Query() filters: any) {
    return this.forecastingService.getVersions(filters);
  }

  @Post('versions')
  @Roles(UserRole.PLANNER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Create new forecast version' })
  @ApiResponse({ status: 201, description: 'Version created' })
  createVersion(
    @Body() createDto: CreateVersionDto,
    @CurrentUser() user: User,
  ) {
    return this.forecastingService.createVersion(createDto, user.id);
  }

  @Post('generate')
  @Roles(UserRole.PLANNER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Generate baseline forecast' })
  @ApiResponse({ status: 200, description: 'Forecast generated' })
  generateForecast(@Body() generateDto: GenerateForecastDto) {
    return this.forecastingService.generateForecast(generateDto);
  }

  @Put('adjust/:versionId')
  @Roles(UserRole.PLANNER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Adjust forecast values' })
  @ApiResponse({ status: 200, description: 'Forecast adjusted' })
  adjustForecast(
    @Param('versionId') versionId: string,
    @Body() adjustDto: AdjustForecastDto,
  ) {
    return this.forecastingService.adjustForecast(versionId, adjustDto);
  }

  @Post('publish/:versionId')
  @Roles(UserRole.PLANNER, UserRole.MANAGER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Publish forecast version' })
  @ApiResponse({ status: 200, description: 'Forecast published' })
  publishForecast(@Param('versionId') versionId: string) {
    return this.forecastingService.publishForecast(versionId);
  }

  @Get('accuracy')
  @Roles(UserRole.PLANNER, UserRole.MANAGER, UserRole.EXECUTIVE)
  @ApiOperation({ summary: 'Get forecast accuracy metrics' })
  @ApiResponse({ status: 200, description: 'Accuracy metrics retrieved' })
  getAccuracy(@Query() query: ForecastAccuracyQuery) {
    return this.forecastingService.getAccuracy(query);
  }
}
