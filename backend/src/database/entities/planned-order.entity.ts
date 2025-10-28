import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { MrpRun } from './mrp-run.entity';

export enum OrderType {
  PURCHASE = 'PURCHASE',
  PRODUCTION = 'PRODUCTION',
  TRANSFER = 'TRANSFER',
}

@Entity('PLANNED_ORDERS')
@Index(['runId', 'itemId', 'plantId'])
export class PlannedOrder {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  runId: string;

  @ManyToOne(() => MrpRun)
  @JoinColumn({ name: 'runId' })
  run: MrpRun;

  @Column({ length: 50 })
  itemId: string;

  @Column({ length: 50 })
  plantId: string;

  @Column({
    type: 'enum',
    enum: OrderType,
  })
  orderType: OrderType;

  @Column({ type: 'date' })
  dueDate: Date;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  quantity: number;

  @Column({ length: 10, default: 'EA' })
  uom: string;

  @Column({ default: false })
  isShortage: boolean;

  @Column({ default: false })
  isLate: boolean;
}
