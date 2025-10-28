import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { WorkCenter } from '../database/entities/work-center.entity';
import { Operation } from '../database/entities/operation.entity';
import { LoadQuery, RebalanceDto } from './dto/capacity.dto';

@Injectable()
export class CapacityService {
  constructor(
    @InjectRepository(WorkCenter)
    private workCenterRepository: Repository<WorkCenter>,
    @InjectRepository(Operation)
    private operationRepository: Repository<Operation>,
  ) {}

  async getLoad(plantId: string, query: LoadQuery) {
    const { from, to, bucket = 'DAY' } = query;

    // Placeholder: Query capacity load from materialized view
    // SELECT * FROM MV_CAPACITY_LOAD WHERE plant_id = :plantId AND period BETWEEN :from AND :to

    const workCenters = await this.workCenterRepository.find({
      where: { plantId, isActive: true },
    });

    // Mock load data - would come from database query
    const loadData = workCenters.map((wc) => ({
      wcId: wc.id,
      wcName: wc.name,
      capacity: wc.capacity,
      periods: [
        // Mock period data
        {
          date: from,
          requiredHours: 40,
          availableHours: wc.capacity,
          utilizationPct: 80,
        },
      ],
    }));

    return {
      plantId,
      period: { from, to },
      bucket,
      workCenters: loadData,
    };
  }

  async rebalance(rebalanceDto: RebalanceDto) {
    const { plantId, rules } = rebalanceDto;

    // Placeholder: Execute capacity rebalancing algorithm
    // In production: PKG_CAPACITY.REBALANCE(p_plant_id, p_rules)

    // Mock rebalancing preview
    return {
      plantId,
      rulesApplied: rules.length,
      preview: {
        operationsMoved: 0,
        utilizationImprovement: 0,
      },
      message: 'Rebalance preview generated. Call commit to apply changes.',
    };
  }
}
