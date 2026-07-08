import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MiStatus, Prisma } from '@prisma/client';
import { paginated } from '../../common/dto/paginated-response.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateMiDto } from './dto/create-mi.dto';
import { MiItemDto } from './dto/mi-item.dto';
import { QueryMiDto } from './dto/query-mi.dto';

@Injectable()
export class MiService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateMiDto, userId: string) {
    await this.assertItemsExist(dto.items);
    if (dto.indent_id) {
      await this.assertIndentExists(dto.indent_id);
    }
    return this.prisma.mi.create({
      data: {
        mi_number: await this.nextNumber(),
        issued_by_user_id: userId,
        ...(dto.indent_id ? { indent: { connect: { id: dto.indent_id } } } : {}),
        items: {
          create: dto.items.map((i) => ({
            quantity: i.quantity,
            item: { connect: { id: i.item_id } },
          })),
        },
      },
      include: { items: true },
    });
  }

  async findAll(query: QueryMiDto) {
    const { page, limit, status, indent_id } = query;
    const where: Prisma.MiWhereInput = {
      ...(status ? { status } : {}),
      ...(indent_id ? { indent_id } : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.mi.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { items: true },
      }),
      this.prisma.mi.count({ where }),
    ]);
    return paginated(data, total, page, limit);
  }

  async findOne(id: string) {
    const mi = await this.prisma.mi.findUnique({ where: { id }, include: { items: true } });
    if (!mi) {
      throw new NotFoundException('MI not found');
    }
    return mi;
  }

  async issue(id: string) {
    const mi = await this.findOne(id);
    if (mi.status !== MiStatus.DRAFT) {
      throw new ConflictException('Only DRAFT MIs can be issued');
    }
    return this.prisma.mi.update({
      where: { id },
      data: { status: MiStatus.ISSUED },
      include: { items: true },
    });
  }

  private async assertItemsExist(items: MiItemDto[]) {
    const ids = [...new Set(items.map((i) => i.item_id))];
    const count = await this.prisma.item.count({ where: { id: { in: ids }, deleted_at: null } });
    if (count !== ids.length) {
      throw new BadRequestException('One or more items do not exist');
    }
  }

  private async assertIndentExists(indentId: string) {
    const indent = await this.prisma.indent.findUnique({
      where: { id: indentId },
      select: { id: true },
    });
    if (!indent) {
      throw new BadRequestException('Linked indent does not exist');
    }
  }

  private async nextNumber() {
    const n = await this.prisma.mi.count();
    return 'MI-' + String(n + 1).padStart(6, '0');
  }
}
