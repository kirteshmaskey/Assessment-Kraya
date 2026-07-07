import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateIndentDto } from './dto/create-indent.dto';
import { QueryIndentsDto } from './dto/query-indents.dto';
import { UpdateIndentDto } from './dto/update-indent.dto';
import { IndentsService } from './indents.service';

@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('indents')
export class IndentsController {
  constructor(private readonly indentsService: IndentsService) {}

  @Post()
  @RequirePermission('indent', 'create')
  create(@Body() dto: CreateIndentDto, @CurrentUser('id') userId: string) {
    return this.indentsService.create(dto, userId);
  }

  @Get()
  @RequirePermission('indent', 'read')
  findAll(@Query() query: QueryIndentsDto) {
    return this.indentsService.findAll(query);
  }

  @Get(':id')
  @RequirePermission('indent', 'read')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.indentsService.findOne(id);
  }

  @Patch(':id')
  @RequirePermission('indent', 'update')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateIndentDto) {
    return this.indentsService.update(id, dto);
  }

  @Post(':id/submit')
  @RequirePermission('indent', 'update')
  submit(@Param('id', ParseUUIDPipe) id: string) {
    return this.indentsService.submit(id);
  }

  @Post(':id/approve')
  @RequirePermission('indent', 'update')
  approve(@Param('id', ParseUUIDPipe) id: string) {
    return this.indentsService.approve(id);
  }

  @Post(':id/reject')
  @RequirePermission('indent', 'update')
  reject(@Param('id', ParseUUIDPipe) id: string) {
    return this.indentsService.reject(id);
  }
}
