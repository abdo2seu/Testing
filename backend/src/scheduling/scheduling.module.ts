import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SchedulingService } from './scheduling.service';
import { SchedulingController } from './scheduling.controller';
import { Operation } from '../database/entities/operation.entity';
import { WorkCenter } from '../database/entities/work-center.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Operation, WorkCenter])],
  controllers: [SchedulingController],
  providers: [SchedulingService],
  exports: [SchedulingService],
})
export class SchedulingModule {}
