import { IndentStatus } from '@prisma/client';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

export class QueryIndentsDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(IndentStatus)
  status?: IndentStatus;

  @IsOptional()
  @IsUUID('all')
  company_id?: string;
}
