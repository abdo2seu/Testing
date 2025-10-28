import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ForecastingService } from './forecasting.service';
import { ForecastingController } from './forecasting.controller';
import { ForecastVersion } from '../database/entities/forecast-version.entity';
import { ForecastDetail } from '../database/entities/forecast-detail.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ForecastVersion, ForecastDetail])],
  controllers: [ForecastingController],
  providers: [ForecastingService],
  exports: [ForecastingService],
})
export class ForecastingModule {}
