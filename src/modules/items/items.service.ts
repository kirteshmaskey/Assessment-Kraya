import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { paginated } from '../../common/dto/paginated-response.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateItemDto } from './dto/create-item.dto';
import { QueryItemsDto } from './dto/query-items.dto';
import { UpdateItemDto } from './dto/update-item.dto';

@Injectable()
export class ItemsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateItemDto, userId: string) {
    try {
      return await this.prisma.item.create({
        data: { ...dto, created_by_user_id: userId },
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictException('item_id already exists');
      }
      throw err;
    }
  }

  async findAll(query: QueryItemsDto) {
    const { page, limit, name, item_code, company_id } = query;
    const where: Prisma.ItemWhereInput = {
      deleted_at: null,
      ...(name ? { name: { contains: name, mode: 'insensitive' } } : {}),
      ...(item_code ? { item_code: { contains: item_code, mode: 'insensitive' } } : {}),
      ...(company_id ? { company_id } : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.item.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.item.count({ where }),
    ]);
    return paginated(data, total, page, limit);
  }

  async findOne(id: string) {
    const item = await this.prisma.item.findFirst({ where: { id, deleted_at: null } });
    if (!item) {
      throw new NotFoundException('Item not found');
    }
    return item;
  }

  async update(id: string, dto: UpdateItemDto, userId: string) {
    await this.findOne(id);
    return this.prisma.item.update({
      where: { id },
      data: { ...dto, last_updated_by_user_id: userId },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.item.update({ where: { id }, data: { deleted_at: new Date() } });
    return { id, deleted: true };
  }
}
