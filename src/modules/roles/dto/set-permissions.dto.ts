import { Type } from 'class-transformer';
import { IsDefined, ValidateNested } from 'class-validator';
import { PermissionMapDto } from './permission-map.dto';

export class SetPermissionsDto {
  @IsDefined()
  @ValidateNested()
  @Type(() => PermissionMapDto)
  permissions!: PermissionMapDto;
}
