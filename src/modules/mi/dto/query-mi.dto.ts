import { MiStatus } from '@prisma/client';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

export class QueryMiDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(MiStatus)
  status?: MiStatus;

  @IsOptional()
  @IsUUID('all')
  indent_id?: string;
}
