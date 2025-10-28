import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  VersionColumn,
  Index,
} from 'typeorm';
import { WorkCenter } from './work-center.entity';

export enum OperationStatus {
  PLANNED = 'PLANNED',
  RELEASED = 'RELEASED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
}

@Entity('OPERATIONS')
@Index(['workOrderId', 'sequence'])
export class Operation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50 })
  workOrderId: string;

  @Column({ type: 'int' })
  sequence: number;

  @Column({ length: 50 })
  wcId: string;

  @ManyToOne(() => WorkCenter)
  @JoinColumn({ name: 'wcId' })
  workCenter: WorkCenter;

  @Column({ length: 50 })
  itemId: string;

  @Column({ type: 'timestamp' })
  startTime: Date;

  @Column({ type: 'timestamp' })
  endTime: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  setupHours: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  runHours: number;

  @Column({
    type: 'enum',
    enum: OperationStatus,
    default: OperationStatus.PLANNED,
  })
  status: OperationStatus;

  @Column({ default: false })
  isFrozen: boolean;

  @VersionColumn()
  versionNo: number;
}
