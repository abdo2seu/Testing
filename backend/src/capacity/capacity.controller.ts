import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { CapacityService } from './capacity.service';
import { Roles, UserRole } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { LoadQuery, RebalanceDto } from './dto/capacity.dto';

@ApiTags('capacity')
@Controller('capacity')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@ApiBearerAuth()
export class CapacityController {
  constructor(private readonly capacityService: CapacityService) {}

  @Get('load/:plantId')
  @Roles(UserRole.PLANNER, UserRole.MANAGER, UserRole.EXECUTIVE)
  @ApiOperation({ summary: 'Get capacity load by plant' })
  @ApiResponse({ status: 200, description: 'Load data retrieved' })
  getLoad(@Param('plantId') plantId: string, @Query() query: LoadQuery) {
    return this.capacityService.getLoad(plantId, query);
  }

  @Post('rebalance')
  @Roles(UserRole.PLANNER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Rebalance capacity' })
  @ApiResponse({ status: 200, description: 'Rebalance completed' })
  rebalance(@Body() rebalanceDto: RebalanceDto) {
    return this.capacityService.rebalance(rebalanceDto);
  }
}
