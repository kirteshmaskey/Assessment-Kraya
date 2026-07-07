import { IsNumber, IsOptional, IsPositive, IsString, IsUUID } from 'class-validator';

export class IndentItemDto {
  @IsUUID('all')
  item_id!: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  quantity!: number;

  @IsOptional()
  @IsString()
  remarks?: string;
}
