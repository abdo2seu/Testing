import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CapacityService } from './capacity.service';
import { CapacityController } from './capacity.controller';
import { WorkCenter } from '../database/entities/work-center.entity';
import { Operation } from '../database/entities/operation.entity';

@Module({
  imports: [TypeOrmModule.forFeature([WorkCenter, Operation])],
  controllers: [CapacityController],
  providers: [CapacityService],
  exports: [CapacityService],
})
export class CapacityModule {}
