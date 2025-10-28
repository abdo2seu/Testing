import { Controller, Get, HttpStatus, HttpException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('iot')
@Controller('iot')
export class IotController {
  private notImplemented() {
    throw new HttpException('Not Implemented - Phase 3', HttpStatus.NOT_IMPLEMENTED);
  }

  @Get('health/:wcId')
  @ApiOperation({ summary: '[Phase 3] Get work center IoT health' })
  @ApiResponse({ status: 501, description: 'Not implemented' })
  getWcHealth() {
    return this.notImplemented();
  }
}
