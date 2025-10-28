import { Controller, Get, Post, HttpStatus, HttpException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('procurement')
@Controller('proc')
export class ProcurementController {
  private notImplemented() {
    throw new HttpException('Not Implemented - Phase 2', HttpStatus.NOT_IMPLEMENTED);
  }

  @Get('suppliers')
  @ApiOperation({ summary: '[Phase 2] List suppliers' })
  @ApiResponse({ status: 501, description: 'Not implemented' })
  listSuppliers() {
    return this.notImplemented();
  }

  @Post('po')
  @ApiOperation({ summary: '[Phase 2] Create purchase order' })
  @ApiResponse({ status: 501, description: 'Not implemented' })
  createPO() {
    return this.notImplemented();
  }

  @Get('po/:id')
  @ApiOperation({ summary: '[Phase 2] Get purchase order' })
  @ApiResponse({ status: 501, description: 'Not implemented' })
  getPO() {
    return this.notImplemented();
  }

  @Get('scorecards')
  @ApiOperation({ summary: '[Phase 2] Vendor scorecards' })
  @ApiResponse({ status: 501, description: 'Not implemented' })
  getVendorScorecards() {
    return this.notImplemented();
  }
}
