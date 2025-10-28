import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { MrpService } from './mrp.service';
import { Roles, UserRole } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../database/entities/user.entity';
import { RunMrpDto } from './dto/mrp.dto';

@ApiTags('mrp')
@Controller('mrp')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@ApiBearerAuth()
export class MrpController {
  constructor(private readonly mrpService: MrpService) {}

  @Post('run')
  @Roles(UserRole.PLANNER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Run MRP calculation' })
  @ApiResponse({ status: 201, description: 'MRP run started' })
  runMrp(@Body() runDto: RunMrpDto, @CurrentUser() user: User) {
    return this.mrpService.runMrp(runDto, user.id);
  }

  @Get('results/:runId')
  @Roles(UserRole.PLANNER, UserRole.PROCUREMENT, UserRole.MANAGER)
  @ApiOperation({ summary: 'Get MRP results' })
  @ApiResponse({ status: 200, description: 'Results retrieved' })
  getResults(@Param('runId') runId: string) {
    return this.mrpService.getResults(runId);
  }

  @Get('exceptions/:runId')
  @Roles(UserRole.PLANNER, UserRole.PROCUREMENT, UserRole.MANAGER)
  @ApiOperation({ summary: 'Get MRP exceptions' })
  @ApiResponse({ status: 200, description: 'Exceptions retrieved' })
  getExceptions(@Param('runId') runId: string) {
    return this.mrpService.getExceptions(runId);
  }

  @Get('pegging/:runId/:supplyId')
  @Roles(UserRole.PLANNER, UserRole.MANAGER)
  @ApiOperation({ summary: 'Get pegging tree for supply' })
  @ApiResponse({ status: 200, description: 'Pegging tree retrieved' })
  getPegging(
    @Param('runId') runId: string,
    @Param('supplyId') supplyId: string,
  ) {
    return this.mrpService.getPegging(runId, supplyId);
  }
}
