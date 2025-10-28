import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  VersionColumn,
  Index,
} from 'typeorm';
import { ForecastVersion } from './forecast-version.entity';

@Entity('FORECAST_DETAILS')
@Index(['versionId', 'itemId', 'plantId', 'periodDate'], { unique: true })
export class ForecastDetail {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  versionId: string;

  @ManyToOne(() => ForecastVersion)
  @JoinColumn({ name: 'versionId' })
  version: ForecastVersion;

  @Column({ length: 50 })
  itemId: string;

  @Column({ length: 50 })
  plantId: string;

  @Column({ type: 'date' })
  periodDate: Date;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  baselineQty: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  adjustmentQty: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  finalQty: number;

  @Column({ length: 10, default: 'EA' })
  uom: string;

  @VersionColumn()
  versionNo: number;
}
