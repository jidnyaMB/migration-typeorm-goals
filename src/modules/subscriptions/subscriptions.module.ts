import { Module } from '@nestjs/common';
import { TypediModule } from '../../core/typedi.module';
import { SubscriptionService } from './subscription.service';
import { SubscriptionController } from './subscription.controller';
import { PlanService } from '../plans/plan.service';
import { InvoiceService } from '../invoices/invoice.service';

@Module({
  imports: [
    TypediModule.forFeature([SubscriptionService, PlanService, InvoiceService]),
  ],
  controllers: [SubscriptionController],
})
export class SubscriptionsModule {}
