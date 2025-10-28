import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { InventoryService } from './inventory.service';
import { Roles, UserRole } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { InventorySummaryQuery, MoveInventoryDto } from './dto/inventory.dto';

@ApiTags('inventory')
@Controller('inventory')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@ApiBearerAuth()
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get('summary')
  @Roles(UserRole.PLANNER, UserRole.PROCUREMENT, UserRole.MANAGER, UserRole.EXECUTIVE)
  @ApiOperation({ summary: 'Get inventory summary' })
  @ApiResponse({ status: 200, description: 'Summary retrieved' })
  getSummary(@Query() query: InventorySummaryQuery) {
    return this.inventoryService.getSummary(query);
  }

  @Post('move')
  @Roles(UserRole.PLANNER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Move inventory' })
  @ApiResponse({ status: 201, description: 'Inventory moved' })
  moveInventory(@Body() moveDto: MoveInventoryDto) {
    return this.inventoryService.moveInventory(moveDto);
  }
}
