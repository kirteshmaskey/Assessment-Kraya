import { Type } from 'class-transformer';
import { ArrayNotEmpty, IsArray, IsOptional, IsUUID, ValidateNested } from 'class-validator';
import { MiItemDto } from './mi-item.dto';

export class CreateMiDto {
  @IsOptional()
  @IsUUID('all')
  indent_id?: string;

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => MiItemDto)
  items!: MiItemDto[];
}
