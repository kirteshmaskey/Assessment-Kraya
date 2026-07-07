import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { IndentStatus, Prisma } from '@prisma/client';
import { paginated } from '../../common/dto/paginated-response.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateIndentDto } from './dto/create-indent.dto';
import { IndentItemDto } from './dto/indent-item.dto';
import { QueryIndentsDto } from './dto/query-indents.dto';
import { UpdateIndentDto } from './dto/update-indent.dto';

@Injectable()
export class IndentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateIndentDto, userId: string) {
    await this.assertItemsExist(dto.items);
    return this.prisma.indent.create({
      data: {
        indent_number: await this.nextNumber(),
        company_id: dto.company_id,
        created_by_user_id: userId,
        remarks: dto.remarks,
        items: {
          create: dto.items.map((i) => ({
            quantity: i.quantity,
            remarks: i.remarks,
            item: { connect: { id: i.item_id } },
          })),
        },
      },
      include: { items: true },
    });
  }

  async findAll(query: QueryIndentsDto) {
    const { page, limit, status, company_id } = query;
    const where: Prisma.IndentWhereInput = {
      ...(status ? { status } : {}),
      ...(company_id ? { company_id } : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.indent.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { items: true },
      }),
      this.prisma.indent.count({ where }),
    ]);
    return paginated(data, total, page, limit);
  }

  async findOne(id: string) {
    const indent = await this.prisma.indent.findUnique({ where: { id }, include: { items: true } });
    if (!indent) {
      throw new NotFoundException('Indent not found');
    }
    return indent;
  }

  async update(id: string, dto: UpdateIndentDto) {
    const indent = await this.findOne(id);
    if (indent.status !== IndentStatus.DRAFT) {
      throw new ConflictException('Only DRAFT indents can be updated');
    }
    if (dto.items) {
      await this.assertItemsExist(dto.items);
    }
    return this.prisma.$transaction(async (tx) => {
      if (dto.items) {
        await tx.indentItem.deleteMany({ where: { indent_id: id } });
        await tx.indentItem.createMany({
          data: dto.items.map((i) => ({
            indent_id: id,
            item_id: i.item_id,
            quantity: i.quantity,
            remarks: i.remarks,
          })),
        });
      }
      return tx.indent.update({
        where: { id },
        data: { remarks: dto.remarks },
        include: { items: true },
      });
    });
  }

  submit(id: string) {
    return this.transition(id, IndentStatus.DRAFT, IndentStatus.SUBMITTED);
  }

  approve(id: string) {
    return this.transition(id, IndentStatus.SUBMITTED, IndentStatus.APPROVED);
  }

  reject(id: string) {
    return this.transition(id, IndentStatus.SUBMITTED, IndentStatus.REJECTED);
  }

  private async transition(id: string, from: IndentStatus, to: IndentStatus) {
    const indent = await this.findOne(id);
    if (indent.status !== from) {
      throw new ConflictException(`Indent must be ${from} to become ${to}`);
    }
    return this.prisma.indent.update({ where: { id }, data: { status: to }, include: { items: true } });
  }

  private async assertItemsExist(items: IndentItemDto[]) {
    const ids = [...new Set(items.map((i) => i.item_id))];
    const count = await this.prisma.item.count({ where: { id: { in: ids }, deleted_at: null } });
    if (count !== ids.length) {
      throw new BadRequestException('One or more items do not exist');
    }
  }

  private async nextNumber() {
    const n = await this.prisma.indent.count();
    return 'IND-' + String(n + 1).padStart(6, '0');
  }
}
