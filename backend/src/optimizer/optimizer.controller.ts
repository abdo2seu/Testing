import { Controller, Post, HttpStatus, HttpException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('optimizer')
@Controller('optimize')
export class OptimizerController {
  private notImplemented() {
    throw new HttpException('Not Implemented - Phase 3', HttpStatus.NOT_IMPLEMENTED);
  }

  @Post('mrp-capacity')
  @ApiOperation({ summary: '[Phase 3] Optimize MRP and capacity together' })
  @ApiResponse({ status: 501, description: 'Not implemented' })
  optimizeMrpCapacity() {
    return this.notImplemented();
  }
}
