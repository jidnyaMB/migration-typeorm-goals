import { Module } from '@nestjs/common';
import { TypediModule } from '../../core/typedi.module';
import { InvoiceService } from './invoice.service';
import { InvoiceController } from './invoice.controller';

@Module({
  imports: [TypediModule.forFeature([InvoiceService])],
  controllers: [InvoiceController],
})
export class InvoicesModule {}
