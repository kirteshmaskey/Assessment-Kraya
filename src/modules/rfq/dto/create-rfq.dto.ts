import { Type } from 'class-transformer';
import { ArrayNotEmpty, IsArray, IsOptional, IsUUID, ValidateNested } from 'class-validator';
import { RfqItemDto } from './rfq-item.dto';

export class CreateRfqDto {
  @IsOptional()
  @IsUUID('all')
  company_id?: string;

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => RfqItemDto)
  items!: RfqItemDto[];
}
