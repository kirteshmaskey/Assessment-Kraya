import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { paginated } from '../../common/dto/paginated-response.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { PermissionMapDto } from './dto/permission-map.dto';
import { UpdateRoleDto } from './dto/update-role.dto';

@Injectable()
export class RolesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateRoleDto) {
    try {
      return await this.prisma.role.create({
        data: {
          name: dto.name,
          description: dto.description,
          permissions: (dto.permissions ?? {}) as unknown as Prisma.InputJsonValue,
        },
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictException('Role name already exists');
      }
      throw err;
    }
  }

  async findAll(query: PaginationQueryDto) {
    const { page, limit } = query;
    const [data, total] = await this.prisma.$transaction([
      this.prisma.role.findMany({
        orderBy: { created_at: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.role.count(),
    ]);
    return paginated(data, total, page, limit);
  }

  async findOne(id: string) {
    const role = await this.prisma.role.findUnique({ where: { id } });
    if (!role) {
      throw new NotFoundException('Role not found');
    }
    return role;
  }

  async update(id: string, dto: UpdateRoleDto) {
    await this.findOne(id);
    try {
      return await this.prisma.role.update({
        where: { id },
        data: { name: dto.name, description: dto.description },
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictException('Role name already exists');
      }
      throw err;
    }
  }

  async setPermissions(id: string, permissions: PermissionMapDto) {
    await this.findOne(id);
    return this.prisma.role.update({
      where: { id },
      data: { permissions: permissions as unknown as Prisma.InputJsonValue },
    });
  }
}
