import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MrpService } from './mrp.service';
import { MrpController } from './mrp.controller';
import { MrpRun } from '../database/entities/mrp-run.entity';
import { PlannedOrder } from '../database/entities/planned-order.entity';

@Module({
  imports: [TypeOrmModule.forFeature([MrpRun, PlannedOrder])],
  controllers: [MrpController],
  providers: [MrpService],
  exports: [MrpService],
})
export class MrpModule {}
