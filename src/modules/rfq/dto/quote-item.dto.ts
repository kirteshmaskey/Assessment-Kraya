import { IsNumber, IsPositive, IsUUID, Min } from 'class-validator';

export class QuoteItemDto {
  @IsUUID('all')
  rfq_item_id!: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  quantity!: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  per_unit_rate!: number;
}
