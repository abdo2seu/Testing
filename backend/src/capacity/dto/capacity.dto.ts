import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsDate, IsEnum, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export enum TimeBucket {
  DAY = 'DAY',
  WEEK = 'WEEK',
  MONTH = 'MONTH',
}

export class LoadQuery {
  @ApiProperty()
  @IsDate()
  @Type(() => Date)
  from: Date;

  @ApiProperty()
  @IsDate()
  @Type(() => Date)
  to: Date;

  @ApiProperty({ enum: TimeBucket, default: TimeBucket.DAY })
  @IsEnum(TimeBucket)
  @IsOptional()
  bucket?: TimeBucket;
}

export class RebalanceRule {
  @ApiProperty()
  @IsString()
  wcId: string;

  @ApiProperty()
  @IsString()
  action: string; // 'level', 'shift', etc.
}

export class RebalanceDto {
  @ApiProperty()
  @IsString()
  plantId: string;

  @ApiProperty({ type: [RebalanceRule] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RebalanceRule)
  rules: RebalanceRule[];
}
