import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Operation } from '../database/entities/operation.entity';
import { WorkCenter } from '../database/entities/work-center.entity';
import { ScheduleViewQuery, UpdateOperationDto } from './dto/schedule.dto';

@Injectable()
export class SchedulingService {
  constructor(
    @InjectRepository(Operation)
    private operationRepository: Repository<Operation>,
    @InjectRepository(WorkCenter)
    private workCenterRepository: Repository<WorkCenter>,
  ) {}

  async getScheduleView(plantId: string, query: ScheduleViewQuery) {
    const { from, to } = query;

    const operations = await this.operationRepository
      .createQueryBuilder('op')
      .leftJoinAndSelect('op.workCenter', 'wc')
      .where('wc.plantId = :plantId', { plantId })
      .andWhere('op.startTime >= :from', { from })
      .andWhere('op.endTime <= :to', { to })
      .orderBy('op.startTime', 'ASC')
      .getMany();

    return {
      plantId,
      period: { from, to },
      operations,
    };
  }

  async updateOperation(operationId: string, updateDto: UpdateOperationDto) {
    const operation = await this.operationRepository.findOne({
      where: { id: operationId },
      relations: ['workCenter'],
    });

    if (!operation) {
      throw new NotFoundException('Operation not found');
    }

    if (operation.isFrozen) {
      throw new BadRequestException('Cannot update frozen operation');
    }

    // Validate time window constraints
    const { start, end, wcId, sequence } = updateDto;

    if (start && end && start >= end) {
      throw new BadRequestException('Start time must be before end time');
    }

    // Update operation
    if (start) operation.startTime = start;
    if (end) operation.endTime = end;
    if (sequence !== undefined) operation.sequence = sequence;
    if (wcId && wcId !== operation.wcId) {
      const newWc = await this.workCenterRepository.findOne({
        where: { id: wcId },
      });
      if (!newWc) {
        throw new NotFoundException('Work center not found');
      }
      operation.wcId = wcId;
    }

    await this.operationRepository.save(operation);

    return {
      message: 'Operation updated successfully',
      operation,
    };
  }
}
