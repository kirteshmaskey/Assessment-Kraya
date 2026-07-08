import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule, JwtSignOptions } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { VendorAuthController } from './vendor-auth.controller';
import { VendorsController } from './vendors.controller';
import { VendorsService } from './vendors.service';
import { VendorJwtStrategy } from './strategies/vendor-jwt.strategy';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('jwt.secret'),
        signOptions: {
          expiresIn: config.get<string>('jwt.expiresIn') as JwtSignOptions['expiresIn'],
        },
      }),
    }),
  ],
  controllers: [VendorsController, VendorAuthController],
  providers: [VendorsService, VendorJwtStrategy],
  exports: [VendorsService],
})
export class VendorsModule {}
