import { Module } from '@nestjs/common';
import { QuotesService } from './quotes.service';
import { RfqController } from './rfq.controller';
import { RfqService } from './rfq.service';
import { VendorRfqController } from './vendor-rfq.controller';

@Module({
  controllers: [RfqController, VendorRfqController],
  providers: [RfqService, QuotesService],
})
export class RfqModule {}
