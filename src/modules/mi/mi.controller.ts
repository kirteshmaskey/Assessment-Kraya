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
import { CreateMiDto } from './dto/create-mi.dto';
import { QueryMiDto } from './dto/query-mi.dto';
import { MiService } from './mi.service';

@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('mi')
export class MiController {
  constructor(private readonly miService: MiService) {}

  @Post()
  @RequirePermission('mi', 'create')
  create(@Body() dto: CreateMiDto, @CurrentUser('id') userId: string) {
    return this.miService.create(dto, userId);
  }

  @Get()
  @RequirePermission('mi', 'read')
  findAll(@Query() query: QueryMiDto) {
    return this.miService.findAll(query);
  }

  @Get(':id')
  @RequirePermission('mi', 'read')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.miService.findOne(id);
  }

  @Post(':id/issue')
  @RequirePermission('mi', 'update')
  issue(@Param('id', ParseUUIDPipe) id: string) {
    return this.miService.issue(id);
  }
}
