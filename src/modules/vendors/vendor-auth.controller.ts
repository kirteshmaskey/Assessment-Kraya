import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { VendorLoginDto } from './dto/vendor-login.dto';
import { VendorJwtAuthGuard } from './guards/vendor-jwt-auth.guard';
import { VendorsService } from './vendors.service';

@Controller('vendor/auth')
export class VendorAuthController {
  constructor(private readonly vendorsService: VendorsService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  login(@Body() dto: VendorLoginDto) {
    return this.vendorsService.login(dto);
  }

  @Get('me')
  @UseGuards(VendorJwtAuthGuard)
  me(@CurrentUser() vendor: unknown) {
    return vendor;
  }
}
