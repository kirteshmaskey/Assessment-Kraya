import { Type } from 'class-transformer';
import { IsBoolean, IsOptional, ValidateNested } from 'class-validator';

export class EntityPermissionDto {
  @IsOptional()
  @IsBoolean()
  create?: boolean;

  @IsOptional()
  @IsBoolean()
  read?: boolean;

  @IsOptional()
  @IsBoolean()
  update?: boolean;

  @IsOptional()
  @IsBoolean()
  delete?: boolean;
}

export class PermissionMapDto {
  @IsOptional()
  @ValidateNested()
  @Type(() => EntityPermissionDto)
  item?: EntityPermissionDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => EntityPermissionDto)
  indent?: EntityPermissionDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => EntityPermissionDto)
  mi?: EntityPermissionDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => EntityPermissionDto)
  rfq?: EntityPermissionDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => EntityPermissionDto)
  vendor?: EntityPermissionDto;
}
