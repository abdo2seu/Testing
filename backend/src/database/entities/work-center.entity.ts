import {
  Entity,
  Column,
  PrimaryColumn,
  VersionColumn,
} from 'typeorm';

@Entity('WORK_CENTERS')
export class WorkCenter {
  @PrimaryColumn({ length: 50 })
  id: string;

  @Column({ length: 50 })
  plantId: string;

  @Column({ length: 200 })
  name: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  capacity: number;

  @Column({ length: 10, default: 'HRS' })
  capacityUom: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 100 })
  utilizationPct: number;

  @Column({ default: true })
  isActive: boolean;

  @VersionColumn()
  versionNo: number;
}
