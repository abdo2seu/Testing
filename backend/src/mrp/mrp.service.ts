import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MrpRun, MrpRunStatus } from '../database/entities/mrp-run.entity';
import { PlannedOrder } from '../database/entities/planned-order.entity';
import { RunMrpDto } from './dto/mrp.dto';

@Injectable()
export class MrpService {
  constructor(
    @InjectRepository(MrpRun)
    private mrpRunRepository: Repository<MrpRun>,
    @InjectRepository(PlannedOrder)
    private plannedOrderRepository: Repository<PlannedOrder>,
  ) {}

  async runMrp(runDto: RunMrpDto, userId: string) {
    // Create MRP run record
    const mrpRun = this.mrpRunRepository.create({
      ...runDto,
      createdBy: { id: userId } as any,
      status: MrpRunStatus.PENDING,
    });

    const savedRun = await this.mrpRunRepository.save(mrpRun);

    // Trigger async MRP calculation (in production, call PL/SQL package)
    // PKG_MRP.RUN_MRP(p_run_id, p_forecast_version_id, p_horizon_days, p_include_so, p_include_projects, p_regen_mode)

    // For now, simulate async processing
    this.processRun(savedRun.id);

    return {
      message: 'MRP run started',
      runId: savedRun.id,
      status: MrpRunStatus.PENDING,
    };
  }

  private async processRun(runId: string) {
    // Placeholder: In production, this would trigger PL/SQL package
    // For now, mark as running then completed
    await this.mrpRunRepository.update(runId, {
      status: MrpRunStatus.RUNNING,
      startedAt: new Date(),
    });

    // Simulate processing delay
    // Real implementation would call Oracle procedure and wait for completion

    await this.mrpRunRepository.update(runId, {
      status: MrpRunStatus.COMPLETED,
      completedAt: new Date(),
    });
  }

  async getResults(runId: string) {
    const run = await this.mrpRunRepository.findOne({
      where: { id: runId },
      relations: ['forecastVersion'],
    });

    if (!run) {
      throw new NotFoundException('MRP run not found');
    }

    const plannedOrders = await this.plannedOrderRepository.find({
      where: { runId },
      order: { dueDate: 'ASC' },
    });

    return {
      run,
      plannedOrders,
      summary: {
        totalOrders: plannedOrders.length,
        shortages: plannedOrders.filter((o) => o.isShortage).length,
        lateSupplies: plannedOrders.filter((o) => o.isLate).length,
      },
    };
  }

  async getExceptions(runId: string) {
    const run = await this.mrpRunRepository.findOne({
      where: { id: runId },
    });

    if (!run) {
      throw new NotFoundException('MRP run not found');
    }

    const exceptions = await this.plannedOrderRepository.find({
      where: [
        { runId, isShortage: true },
        { runId, isLate: true },
      ],
    });

    return {
      runId,
      exceptions,
      count: exceptions.length,
    };
  }

  async getPegging(runId: string, supplyId: string) {
    // Placeholder: Query pegging tree from database
    // In production: SELECT * FROM MV_PEGGING_TREE WHERE run_id = :runId AND supply_id = :supplyId

    return {
      runId,
      supplyId,
      tree: {
        // Mock pegging tree structure
        supply: {
          id: supplyId,
          type: 'PLANNED_ORDER',
          itemId: 'ITEM-001',
          qty: 100,
          dueDate: new Date(),
        },
        demands: [
          // Would come from database query
        ],
      },
    };
  }
}
