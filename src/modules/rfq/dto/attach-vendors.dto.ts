import { ArrayNotEmpty, IsArray, IsUUID } from 'class-validator';

export class AttachVendorsDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('all', { each: true })
  vendorIds!: string[];
}
