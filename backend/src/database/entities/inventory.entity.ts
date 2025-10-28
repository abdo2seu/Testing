import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  VersionColumn,
  Index,
} from 'typeorm';

@Entity('INVENTORY')
@Index(['plantId', 'warehouseId', 'itemId', 'lot'])
export class Inventory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50 })
  plantId: string;

  @Column({ length: 50 })
  warehouseId: string;

  @Column({ length: 50 })
  binId: string;

  @Column({ length: 50 })
  itemId: string;

  @Column({ length: 50, nullable: true })
  lot: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  onHandQty: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  reservedQty: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  availableQty: number;

  @Column({ length: 10, default: 'EA' })
  uom: string;

  @Column({ type: 'date', nullable: true })
  receiptDate: Date;

  @UpdateDateColumn()
  lastMovement: Date;

  @VersionColumn()
  versionNo: number;
}
