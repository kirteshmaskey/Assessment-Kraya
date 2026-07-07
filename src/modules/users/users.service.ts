import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { paginated } from '../../common/dto/paginated-response.dto';
import { PrismaService } from '../../prisma/prisma.service';

const USER_SELECT = {
  id: true,
  name: true,
  email: true,
  phone: true,
  is_admin: true,
  is_active: true,
  created_at: true,
  updated_at: true,
  roles: { select: { role: { select: { id: true, name: true } } } },
} satisfies Prisma.UserSelect;

type UserRow = Prisma.UserGetPayload<{ select: typeof USER_SELECT }>;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: PaginationQueryDto) {
    const { page, limit } = query;
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        select: USER_SELECT,
        orderBy: { created_at: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.user.count(),
    ]);
    return paginated(rows.map((u) => this.toDto(u)), total, page, limit);
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id }, select: USER_SELECT });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.toDto(user);
  }

  async assignRoles(id: string, roleIds: string[]) {
    await this.findOne(id);
    const uniqueIds = [...new Set(roleIds)];

    const found = await this.prisma.role.count({ where: { id: { in: uniqueIds } } });
    if (found !== uniqueIds.length) {
      throw new BadRequestException('One or more roles do not exist');
    }

    await this.prisma.$transaction([
      this.prisma.userRole.deleteMany({ where: { user_id: id } }),
      this.prisma.userRole.createMany({
        data: uniqueIds.map((role_id) => ({ user_id: id, role_id })),
      }),
    ]);
    return this.findOne(id);
  }

  async setActive(id: string, isActive: boolean) {
    await this.findOne(id);
    const user = await this.prisma.user.update({
      where: { id },
      data: { is_active: isActive },
      select: USER_SELECT,
    });
    return this.toDto(user);
  }

  private toDto(user: UserRow) {
    return { ...user, roles: user.roles.map((ur) => ur.role) };
  }
}
