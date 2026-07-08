import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { VendorJwtAuthGuard } from '../vendors/guards/vendor-jwt-auth.guard';
import { SubmitQuoteDto } from './dto/submit-quote.dto';
import { QuotesService } from './quotes.service';

@UseGuards(VendorJwtAuthGuard)
@Controller('vendor/rfqs')
export class VendorRfqController {
  constructor(private readonly quotesService: QuotesService) {}

  @Get()
  listSent(@CurrentUser('id') vendorId: string, @Query() query: PaginationQueryDto) {
    return this.quotesService.listSent(vendorId, query);
  }

  @Get(':id')
  getSent(@CurrentUser('id') vendorId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.quotesService.getSent(vendorId, id);
  }

  @Post(':id/quote')
  submitQuote(
    @CurrentUser('id') vendorId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SubmitQuoteDto,
  ) {
    return this.quotesService.submitQuote(vendorId, id, dto);
  }
}
