import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsBoolean, IsOptional, Min } from 'class-validator';

export class RunMrpDto {
  @ApiProperty()
  @IsString()
  runName: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  forecastVersionId?: string;

  @ApiProperty({ default: 90 })
  @IsNumber()
  @Min(1)
  horizonDays: number;

  @ApiProperty({ default: true })
  @IsBoolean()
  @IsOptional()
  includeSO?: boolean;

  @ApiProperty({ default: false })
  @IsBoolean()
  @IsOptional()
  includeProjects?: boolean;

  @ApiProperty({ default: false })
  @IsBoolean()
  @IsOptional()
  regenMode?: boolean;
}
