import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsDate, IsNumber, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class ScheduleViewQuery {
  @ApiProperty()
  @IsDate()
  @Type(() => Date)
  from: Date;

  @ApiProperty()
  @IsDate()
  @Type(() => Date)
  to: Date;
}

export class UpdateOperationDto {
  @ApiProperty({ required: false })
  @IsDate()
  @Type(() => Date)
  @IsOptional()
  start?: Date;

  @ApiProperty({ required: false })
  @IsDate()
  @Type(() => Date)
  @IsOptional()
  end?: Date;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  wcId?: string;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  sequence?: number;
}
