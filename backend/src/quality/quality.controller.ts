import { Controller, Get, Post, Put, HttpStatus, HttpException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('quality')
@Controller('quality')
export class QualityController {
  private notImplemented() {
    throw new HttpException('Not Implemented - Phase 2', HttpStatus.NOT_IMPLEMENTED);
  }

  @Get('lot/:id')
  @ApiOperation({ summary: '[Phase 2] Get lot quality view' })
  @ApiResponse({ status: 501, description: 'Not implemented' })
  getLotView() {
    return this.notImplemented();
  }

  @Put('hold/:lotId')
  @ApiOperation({ summary: '[Phase 2] Hold lot' })
  @ApiResponse({ status: 501, description: 'Not implemented' })
  holdLot() {
    return this.notImplemented();
  }

  @Put('release/:lotId')
  @ApiOperation({ summary: '[Phase 2] Release lot' })
  @ApiResponse({ status: 501, description: 'Not implemented' })
  releaseLot() {
    return this.notImplemented();
  }
}
