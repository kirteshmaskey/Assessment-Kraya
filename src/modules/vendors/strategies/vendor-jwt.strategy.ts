import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../../prisma/prisma.service';
import { VendorJwtPayload } from '../vendor-jwt-payload.interface';

@Injectable()
export class VendorJwtStrategy extends PassportStrategy(Strategy, 'jwt-vendor') {
  constructor(
    config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('jwt.secret')!,
    });
  }

  async validate(payload: VendorJwtPayload) {
    if (payload.type !== 'vendor') {
      throw new UnauthorizedException('Invalid token type');
    }
    const vendor = await this.prisma.vendor.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        company_name: true,
        is_active: true,
        created_at: true,
        updated_at: true,
      },
    });
    if (!vendor || !vendor.is_active) {
      throw new UnauthorizedException('Vendor not found or inactive');
    }
    return vendor;
  }
}
