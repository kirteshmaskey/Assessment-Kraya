import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RfqStatus } from '@prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { paginated } from '../../common/dto/paginated-response.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { SubmitQuoteDto } from './dto/submit-quote.dto';

@Injectable()
export class QuotesService {
  constructor(private readonly prisma: PrismaService) {}

  async listSent(vendorId: string, query: PaginationQueryDto) {
    const { page, limit } = query;
    const where = {
      status: RfqStatus.SENT,
      vendors: { some: { vendor_id: vendorId } },
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.rfq.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { items: true },
      }),
      this.prisma.rfq.count({ where }),
    ]);
    return paginated(data, total, page, limit);
  }

  async getSent(vendorId: string, rfqId: string) {
    const rfq = await this.prisma.rfq.findFirst({
      where: { id: rfqId, status: RfqStatus.SENT, vendors: { some: { vendor_id: vendorId } } },
      include: { items: true },
    });
    if (!rfq) {
      throw new NotFoundException('RFQ not found or not available to you');
    }
    return rfq;
  }

  async submitQuote(vendorId: string, rfqId: string, dto: SubmitQuoteDto) {
    const rfq = await this.prisma.rfq.findUnique({
      where: { id: rfqId },
      include: {
        items: { select: { id: true } },
        vendors: { where: { vendor_id: vendorId }, select: { id: true } },
      },
    });
    if (!rfq) {
      throw new NotFoundException('RFQ not found');
    }
    if (rfq.status !== RfqStatus.SENT) {
      throw new ConflictException('RFQ is not open for quoting');
    }
    if (rfq.vendors.length === 0) {
      throw new ForbiddenException('You are not invited to quote on this RFQ');
    }

    const rfqItemIds = new Set(rfq.items.map((i) => i.id));
    for (const qi of dto.items) {
      if (!rfqItemIds.has(qi.rfq_item_id)) {
        throw new BadRequestException('A quote item does not belong to this RFQ');
      }
    }

    const existing = await this.prisma.quote.findUnique({
      where: { rfq_id_vendor_id: { rfq_id: rfqId, vendor_id: vendorId } },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException('You have already submitted a quote for this RFQ');
    }

    return this.prisma.quote.create({
      data: {
        rfq: { connect: { id: rfqId } },
        vendor: { connect: { id: vendorId } },
        items: {
          create: dto.items.map((qi) => ({
            quantity: qi.quantity,
            per_unit_rate: qi.per_unit_rate,
            rfq_item: { connect: { id: qi.rfq_item_id } },
          })),
        },
      },
      include: { items: true },
    });
  }
}
