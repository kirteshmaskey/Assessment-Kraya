import { IsNumber, IsPositive, IsUUID } from 'class-validator';

export class RfqItemDto {
  @IsUUID('all')
  item_id!: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  quantity!: number;
}
