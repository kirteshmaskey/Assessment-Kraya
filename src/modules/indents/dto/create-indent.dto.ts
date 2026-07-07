import { Type } from 'class-transformer';
import { ArrayNotEmpty, IsArray, IsOptional, IsString, IsUUID, ValidateNested } from 'class-validator';
import { IndentItemDto } from './indent-item.dto';

export class CreateIndentDto {
  @IsOptional()
  @IsUUID('all')
  company_id?: string;

  @IsOptional()
  @IsString()
  remarks?: string;

  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => IndentItemDto)
  items!: IndentItemDto[];
}
