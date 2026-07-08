import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, RfqStatus } from '@prisma/client';
import { paginated } from '../../common/dto/paginated-response.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateRfqDto } from './dto/create-rfq.dto';
import { QueryRfqDto } from './dto/query-rfq.dto';
import { RfqItemDto } from './dto/rfq-item.dto';

@Injectable()
export class RfqService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateRfqDto, userId: string) {
    await this.assertItemsExist(dto.items);
    return this.prisma.rfq.create({
      data: {
        rfq_number: await this.nextNumber(),
        company_id: dto.company_id,
        created_by_user_id: userId,
        items: {
          create: dto.items.map((i) => ({
            quantity: i.quantity,
            item: { connect: { id: i.item_id } },
          })),
        },
      },
      include: { items: true, vendors: true },
    });
  }

  async attachVendors(id: string, vendorIds: string[]) {
    const rfq = await this.findOne(id);
    if (rfq.status !== RfqStatus.DRAFT) {
      throw new ConflictException('Vendors can only be attached to a DRAFT RFQ');
    }
    const ids = [...new Set(vendorIds)];
    const count = await this.prisma.vendor.count({ where: { id: { in: ids } } });
    if (count !== ids.length) {
      throw new BadRequestException('One or more vendors do not exist');
    }
    await this.prisma.rfqVendor.createMany({
      data: ids.map((vendor_id) => ({ rfq_id: id, vendor_id })),
      skipDuplicates: true,
    });
    return this.findOne(id);
  }

  async send(id: string) {
    const rfq = await this.findOne(id);
    if (rfq.status !== RfqStatus.DRAFT) {
      throw new ConflictException('Only DRAFT RFQs can be sent');
    }
    if (rfq.vendors.length === 0) {
      throw new BadRequestException('Attach at least one vendor before sending');
    }
    return this.prisma.rfq.update({
      where: { id },
      data: { status: RfqStatus.SENT },
      include: { items: true, vendors: true },
    });
  }

  async close(id: string) {
    const rfq = await this.findOne(id);
    if (rfq.status !== RfqStatus.SENT) {
      throw new ConflictException('Only SENT RFQs can be closed');
    }
    return this.prisma.rfq.update({
      where: { id },
      data: { status: RfqStatus.CLOSED },
      include: { items: true, vendors: true },
    });
  }

  async findAll(query: QueryRfqDto) {
    const { page, limit, status, company_id } = query;
    const where: Prisma.RfqWhereInput = {
      ...(status ? { status } : {}),
      ...(company_id ? { company_id } : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.rfq.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { items: true, vendors: true },
      }),
      this.prisma.rfq.count({ where }),
    ]);
    return paginated(data, total, page, limit);
  }

  async findOne(id: string) {
    const rfq = await this.prisma.rfq.findUnique({
      where: { id },
      include: { items: true, vendors: true },
    });
    if (!rfq) {
      throw new NotFoundException('RFQ not found');
    }
    return rfq;
  }

  async findQuotes(id: string) {
    await this.findOne(id);
    return this.prisma.quote.findMany({
      where: { rfq_id: id },
      include: {
        items: true,
        vendor: { select: { id: true, name: true, company_name: true } },
      },
    });
  }

  private async assertItemsExist(items: RfqItemDto[]) {
    const ids = [...new Set(items.map((i) => i.item_id))];
    const count = await this.prisma.item.count({ where: { id: { in: ids }, deleted_at: null } });
    if (count !== ids.length) {
      throw new BadRequestException('One or more items do not exist');
    }
  }

  private async nextNumber() {
    const n = await this.prisma.rfq.count();
    return 'RFQ-' + String(n + 1).padStart(6, '0');
  }
}
