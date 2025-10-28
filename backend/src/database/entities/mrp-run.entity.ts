import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  VersionColumn,
} from 'typeorm';
import { User } from './user.entity';
import { ForecastVersion } from './forecast-version.entity';

export enum MrpRunStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

@Entity('MRP_RUNS')
export class MrpRun {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  runName: string;

  @Column({ type: 'uuid', nullable: true })
  forecastVersionId: string;

  @ManyToOne(() => ForecastVersion, { nullable: true })
  @JoinColumn({ name: 'forecastVersionId' })
  forecastVersion: ForecastVersion;

  @Column({ type: 'int' })
  horizonDays: number;

  @Column({ default: true })
  includeSO: boolean;

  @Column({ default: false })
  includeProjects: boolean;

  @Column({ default: false })
  regenMode: boolean;

  @Column({
    type: 'enum',
    enum: MrpRunStatus,
    default: MrpRunStatus.PENDING,
  })
  status: MrpRunStatus;

  @Column({ nullable: true })
  startedAt: Date;

  @Column({ nullable: true })
  completedAt: Date;

  @Column({ type: 'text', nullable: true })
  errorMessage: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  createdBy: User;

  @CreateDateColumn()
  createdAt: Date;

  @VersionColumn()
  versionNo: number;
}
