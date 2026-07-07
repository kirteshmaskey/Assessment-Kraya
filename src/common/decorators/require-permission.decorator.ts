import { SetMetadata } from '@nestjs/common';
import { PermissionAction, PermissionEntity } from '../rbac/permission.constants';

export const PERMISSION_KEY = 'required_permission';

export interface RequiredPermission {
  entity: PermissionEntity;
  action: PermissionAction;
}

export const RequirePermission = (entity: PermissionEntity, action: PermissionAction) =>
  SetMetadata(PERMISSION_KEY, { entity, action } as RequiredPermission);
