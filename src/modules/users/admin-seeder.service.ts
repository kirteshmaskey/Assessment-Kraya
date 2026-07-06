import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service';

const SUPER_ADMIN_ROLE_NAME = 'Super Admin';

// Super admin can perform all operations.
const ALL_PERMISSIONS = {
  item: { create: true, read: true, update: true, delete: true },
  indent: { create: true, read: true, update: true, delete: true },
  mi: { create: true, read: true, update: true, delete: true },
  rfq: { create: true, read: true, update: true, delete: true },
  vendor: { create: true, read: true, update: true, delete: true },
};

// Ensures a super admin user exists on application startup.
@Injectable()
export class AdminSeederService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AdminSeederService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const email = this.config.get<string>('superAdmin.email')!;
    const phone = this.config.get<string>('superAdmin.phone')!;
    const password = this.config.get<string>('superAdmin.password')!;

    const existing = await this.prisma.user.findFirst({
      where: { OR: [{ email }, { phone }] },
    });
    if (existing) {
      this.logger.log(`Super admin already exists (${existing.email}) - skipping seed`);
      return;
    }

    const role = await this.prisma.role.upsert({
      where: { name: SUPER_ADMIN_ROLE_NAME },
      update: { permissions: ALL_PERMISSIONS },
      create: {
        name: SUPER_ADMIN_ROLE_NAME,
        description: 'Full access to all operations',
        permissions: ALL_PERMISSIONS,
      },
    });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await this.prisma.user.create({
      data: {
        name: 'Super Admin',
        email,
        phone,
        password: hashedPassword,
        is_admin: true,
        is_active: true,
        roles: { create: [{ role: { connect: { id: role.id } } }] },
      },
    });

    this.logger.log(`Super admin created (${user.email})`);
  }
}
