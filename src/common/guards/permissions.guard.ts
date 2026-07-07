import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSION_KEY, RequiredPermission } from '../decorators/require-permission.decorator';

type PermissionMap = Record<string, Record<string, boolean>>;

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<RequiredPermission>(PERMISSION_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!required) {
      return true;
    }

    const user = ctx.switchToHttp().getRequest().user;
    if (!user) {
      throw new ForbiddenException('No authenticated user');
    }
    if (user.is_admin) {
      return true;
    }

    const roles: Array<{ role?: { permissions?: PermissionMap } }> = user.roles ?? [];
    const allowed = roles.some(
      (ur) => ur.role?.permissions?.[required.entity]?.[required.action] === true,
    );
    if (!allowed) {
      throw new ForbiddenException(`Missing permission: ${required.entity}.${required.action}`);
    }
    return true;
  }
}
