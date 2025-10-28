import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsDate,
  IsOptional,
  IsEnum,
  IsNumber,
  IsArray,
  ValidateNested,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ForecastStatus } from '../../database/entities/forecast-version.entity';

export class CreateVersionDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty()
  @IsDate()
  @Type(() => Date)
  startDate: Date;

  @ApiProperty()
  @IsDate()
  @Type(() => Date)
  endDate: Date;
}

export enum ForecastModel {
  MOVING_AVG = 'MOVING_AVG',
  EXPONENTIAL_SMOOTHING = 'EXPONENTIAL_SMOOTHING',
  LINEAR_REGRESSION = 'LINEAR_REGRESSION',
}

export class GenerateForecastDto {
  @ApiProperty()
  @IsString()
  versionId: string;

  @ApiProperty({ enum: ForecastModel, default: ForecastModel.MOVING_AVG })
  @IsEnum(ForecastModel)
  @IsOptional()
  model?: ForecastModel;

  @ApiProperty({ default: 12 })
  @IsNumber()
  @Min(1)
  @Max(36)
  @IsOptional()
  lookback?: number;
}

export enum AdjustmentType {
  ADDITIVE = 'additive',
  MULTIPLICATIVE = 'multiplicative',
  OVERRIDE = 'override',
}

export class AdjustmentRule {
  @ApiProperty({ enum: AdjustmentType })
  @IsEnum(AdjustmentType)
  type: AdjustmentType;

  @ApiProperty()
  @IsNumber()
  value: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  itemId?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  plantId?: string;

  @ApiProperty({ required: false })
  @IsDate()
  @Type(() => Date)
  @IsOptional()
  startDate?: Date;

  @ApiProperty({ required: false })
  @IsDate()
  @Type(() => Date)
  @IsOptional()
  endDate?: Date;
}

export class AdjustForecastDto {
  @ApiProperty({ type: [AdjustmentRule] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AdjustmentRule)
  rules: AdjustmentRule[];
}

export class ForecastAccuracyQuery {
  @ApiProperty()
  @IsString()
  versionId: string;

  @ApiProperty()
  @IsDate()
  @Type(() => Date)
  from: Date;

  @ApiProperty()
  @IsDate()
  @Type(() => Date)
  to: Date;
}
