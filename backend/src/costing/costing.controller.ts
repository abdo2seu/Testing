import { Controller, Get, Post, HttpStatus, HttpException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('costing')
@Controller('cost')
export class CostingController {
  private notImplemented() {
    throw new HttpException('Not Implemented - Phase 2', HttpStatus.NOT_IMPLEMENTED);
  }

  @Post('rollup')
  @ApiOperation({ summary: '[Phase 2] Cost rollup' })
  @ApiResponse({ status: 501, description: 'Not implemented' })
  rollupCosts() {
    return this.notImplemented();
  }

  @Get('standard/:itemId')
  @ApiOperation({ summary: '[Phase 2] Get standard cost' })
  @ApiResponse({ status: 501, description: 'Not implemented' })
  getStandardCost() {
    return this.notImplemented();
  }

  @Post('simulate')
  @ApiOperation({ summary: '[Phase 2] Simulate cost changes' })
  @ApiResponse({ status: 501, description: 'Not implemented' })
  simulateCost() {
    return this.notImplemented();
  }
}
