import {
  Controller,
  Get,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { SchedulingService } from './scheduling.service';
import { Roles, UserRole } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { ScheduleViewQuery, UpdateOperationDto } from './dto/schedule.dto';

@ApiTags('scheduling')
@Controller('schedule')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@ApiBearerAuth()
export class SchedulingController {
  constructor(private readonly schedulingService: SchedulingService) {}

  @Get('view/:plantId')
  @Roles(UserRole.PLANNER, UserRole.MANAGER, UserRole.EXECUTIVE)
  @ApiOperation({ summary: 'Get schedule view for plant' })
  @ApiResponse({ status: 200, description: 'Schedule retrieved' })
  getScheduleView(
    @Param('plantId') plantId: string,
    @Query() query: ScheduleViewQuery,
  ) {
    return this.schedulingService.getScheduleView(plantId, query);
  }

  @Put('update/:operationId')
  @Roles(UserRole.PLANNER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Update operation schedule' })
  @ApiResponse({ status: 200, description: 'Operation updated' })
  updateOperation(
    @Param('operationId') operationId: string,
    @Body() updateDto: UpdateOperationDto,
  ) {
    return this.schedulingService.updateOperation(operationId, updateDto);
  }
}
