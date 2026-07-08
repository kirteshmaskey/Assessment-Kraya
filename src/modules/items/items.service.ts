import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Item, Prisma } from '@prisma/client';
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
      const item = await this.prisma.item.create({
        data: { ...dto, created_by_user_id: userId },
      });
      return this.withLock(item, false);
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
    const lockedIds = await this.lockedIdSet(data.map((i) => i.id));
    return paginated(
      data.map((i) => this.withLock(i, lockedIds.has(i.id))),
      total,
      page,
      limit,
    );
  }

  async findOne(id: string) {
    const item = await this.prisma.item.findFirst({ where: { id, deleted_at: null } });
    if (!item) {
      throw new NotFoundException('Item not found');
    }
    return this.withLock(item, await this.isLocked(id));
  }

  async update(id: string, dto: UpdateItemDto, userId: string) {
    const existing = await this.findOne(id);
    if (existing.is_locked) {
      throw new ConflictException('Item is locked (in use) and cannot be modified');
    }
    const item = await this.prisma.item.update({
      where: { id },
      data: { ...dto, last_updated_by_user_id: userId },
    });
    return this.withLock(item, false);
  }

  async remove(id: string) {
    const existing = await this.findOne(id);
    if (existing.is_locked) {
      throw new ConflictException('Item is locked (in use) and cannot be deleted');
    }
    await this.prisma.item.update({ where: { id }, data: { deleted_at: new Date() } });
    return { id, deleted: true };
  }

  private withLock(item: Item, is_locked: boolean) {
    return { ...item, is_locked };
  }

  // An item is locked once it is referenced.
  private async isLocked(id: string): Promise<boolean> {
    const [indentRef, miRef, rfqRef] = await Promise.all([
      this.prisma.indentItem.findFirst({ where: { item_id: id }, select: { id: true } }),
      this.prisma.miItem.findFirst({ where: { item_id: id }, select: { id: true } }),
      this.prisma.rfqItem.findFirst({ where: { item_id: id }, select: { id: true } }),
    ]);
    return indentRef !== null || miRef !== null || rfqRef !== null;
  }

  private async lockedIdSet(ids: string[]): Promise<Set<string>> {
    if (ids.length === 0) {
      return new Set();
    }
    const [indentRefs, miRefs, rfqRefs] = await Promise.all([
      this.prisma.indentItem.findMany({
        where: { item_id: { in: ids } },
        select: { item_id: true },
        distinct: ['item_id'],
      }),
      this.prisma.miItem.findMany({
        where: { item_id: { in: ids } },
        select: { item_id: true },
        distinct: ['item_id'],
      }),
      this.prisma.rfqItem.findMany({
        where: { item_id: { in: ids } },
        select: { item_id: true },
        distinct: ['item_id'],
      }),
    ]);
    return new Set([...indentRefs, ...miRefs, ...rfqRefs].map((r) => r.item_id));
  }
}
