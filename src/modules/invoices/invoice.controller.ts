import { Controller, Get, Param, Patch } from '@nestjs/common';
import { InvoiceService } from './invoice.service';

@Controller()
export class InvoiceController {
  constructor(private readonly invoiceService: InvoiceService) {}

  @Get('invoices/:id')
  findOne(@Param('id') id: string) {
    return this.invoiceService.findByIdOrThrow(id);
  }

  @Get('subscriptions/:subscriptionId/invoices')
  findBySubscription(@Param('subscriptionId') subscriptionId: string) {
    return this.invoiceService.findBySubscription(subscriptionId);
  }

  @Patch('invoices/:id/pay')
  markPaid(@Param('id') id: string) {
    return this.invoiceService.markPaid(id);
  }

  @Patch('invoices/:id/void')
  voidInvoice(@Param('id') id: string) {
    return this.invoiceService.voidInvoice(id);
  }
}
