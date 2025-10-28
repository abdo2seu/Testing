import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, ValidateNested, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class InventorySummaryQuery {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  plantId?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  warehouseId?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  itemId?: string;
}

export class LocationDto {
  @ApiProperty()
  @IsString()
  wh: string;

  @ApiProperty()
  @IsString()
  bin: string;
}

export class MoveInventoryDto {
  @ApiProperty()
  @IsString()
  itemId: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  lot?: string;

  @ApiProperty({ type: LocationDto })
  @ValidateNested()
  @Type(() => LocationDto)
  from: LocationDto;

  @ApiProperty({ type: LocationDto })
  @ValidateNested()
  @Type(() => LocationDto)
  to: LocationDto;

  @ApiProperty()
  @IsNumber()
  @Min(0.01)
  qty: number;

  @ApiProperty({ default: 'EA' })
  @IsString()
  uom: string;
}
