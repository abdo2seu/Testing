import { Controller, Post, HttpStatus, HttpException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('network')
@Controller('network')
export class NetworkController {
  private notImplemented() {
    throw new HttpException('Not Implemented - Phase 3', HttpStatus.NOT_IMPLEMENTED);
  }

  @Post('run')
  @ApiOperation({ summary: '[Phase 3] Run network planning' })
  @ApiResponse({ status: 501, description: 'Not implemented' })
  runNetworkPlanning() {
    return this.notImplemented();
  }
}
