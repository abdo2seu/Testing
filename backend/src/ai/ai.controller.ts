import { Controller, Post, HttpStatus, HttpException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('ai')
@Controller('forecast/ai')
export class AiController {
  private notImplemented() {
    throw new HttpException('Not Implemented - Phase 2 (Python Sidecar)', HttpStatus.NOT_IMPLEMENTED);
  }

  @Post('train')
  @ApiOperation({ summary: '[Phase 2] Train AI forecast model' })
  @ApiResponse({ status: 501, description: 'Not implemented' })
  trainModel() {
    return this.notImplemented();
  }

  @Post('predict')
  @ApiOperation({ summary: '[Phase 2] Generate AI predictions' })
  @ApiResponse({ status: 501, description: 'Not implemented' })
  predict() {
    return this.notImplemented();
  }
}
