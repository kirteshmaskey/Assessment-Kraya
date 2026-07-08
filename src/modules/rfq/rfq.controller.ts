import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AttachVendorsDto } from './dto/attach-vendors.dto';
import { CreateRfqDto } from './dto/create-rfq.dto';
import { QueryRfqDto } from './dto/query-rfq.dto';
import { RfqService } from './rfq.service';

@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('rfq')
export class RfqController {
  constructor(private readonly rfqService: RfqService) {}

  @Post()
  @RequirePermission('rfq', 'create')
  create(@Body() dto: CreateRfqDto, @CurrentUser('id') userId: string) {
    return this.rfqService.create(dto, userId);
  }

  @Get()
  @RequirePermission('rfq', 'read')
  findAll(@Query() query: QueryRfqDto) {
    return this.rfqService.findAll(query);
  }

  @Get(':id')
  @RequirePermission('rfq', 'read')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.rfqService.findOne(id);
  }

  @Get(':id/quotes')
  @RequirePermission('rfq', 'read')
  findQuotes(@Param('id', ParseUUIDPipe) id: string) {
    return this.rfqService.findQuotes(id);
  }

  @Post(':id/vendors')
  @RequirePermission('rfq', 'update')
  attachVendors(@Param('id', ParseUUIDPipe) id: string, @Body() dto: AttachVendorsDto) {
    return this.rfqService.attachVendors(id, dto.vendorIds);
  }

  @Post(':id/send')
  @RequirePermission('rfq', 'update')
  send(@Param('id', ParseUUIDPipe) id: string) {
    return this.rfqService.send(id);
  }

  @Post(':id/close')
  @RequirePermission('rfq', 'update')
  close(@Param('id', ParseUUIDPipe) id: string) {
    return this.rfqService.close(id);
  }
}
