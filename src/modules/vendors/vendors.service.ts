import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { paginated } from '../../common/dto/paginated-response.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateVendorDto } from './dto/create-vendor.dto';
import { QueryVendorsDto } from './dto/query-vendors.dto';
import { UpdateVendorDto } from './dto/update-vendor.dto';
import { VendorLoginDto } from './dto/vendor-login.dto';

const SALT_ROUNDS = 10;

const VENDOR_SELECT = {
  id: true,
  name: true,
  email: true,
  phone: true,
  address: true,
  company_name: true,
  is_active: true,
  created_at: true,
  updated_at: true,
} satisfies Prisma.VendorSelect;

@Injectable()
export class VendorsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async create(dto: CreateVendorDto) {
    const password = await bcrypt.hash(dto.password, SALT_ROUNDS);
    try {
      return await this.prisma.vendor.create({
        data: {
          name: dto.name,
          email: dto.email,
          phone: dto.phone,
          address: dto.address,
          company_name: dto.company_name,
          password,
        },
        select: VENDOR_SELECT,
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictException('Vendor email already in use');
      }
      throw err;
    }
  }

  async findAll(query: QueryVendorsDto) {
    const { page, limit, name, company_name } = query;
    const where: Prisma.VendorWhereInput = {
      ...(name ? { name: { contains: name, mode: 'insensitive' } } : {}),
      ...(company_name ? { company_name: { contains: company_name, mode: 'insensitive' } } : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.vendor.findMany({
        where,
        select: VENDOR_SELECT,
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.vendor.count({ where }),
    ]);
    return paginated(data, total, page, limit);
  }

  async findOne(id: string) {
    const vendor = await this.prisma.vendor.findUnique({ where: { id }, select: VENDOR_SELECT });
    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }
    return vendor;
  }

  async update(id: string, dto: UpdateVendorDto) {
    await this.findOne(id);
    const data: Prisma.VendorUpdateInput = { ...dto };
    if (dto.password) {
      data.password = await bcrypt.hash(dto.password, SALT_ROUNDS);
    }
    try {
      return await this.prisma.vendor.update({ where: { id }, data, select: VENDOR_SELECT });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictException('Vendor email already in use');
      }
      throw err;
    }
  }

  async login(dto: VendorLoginDto) {
    const vendor = await this.prisma.vendor.findUnique({ where: { email: dto.email } });
    if (!vendor) {
      throw new UnauthorizedException('Invalid credentials');
    }
    if (!vendor.is_active) {
      throw new ForbiddenException('Vendor account is deactivated');
    }
    const valid = await bcrypt.compare(dto.password, vendor.password);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const { password: _password, ...safe } = vendor;
    return {
      access_token: this.jwt.sign({ sub: vendor.id, type: 'vendor' }),
      vendor: safe,
    };
  }
}
