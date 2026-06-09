import { Module } from '@nestjs/common';
import { DatabaseModule } from './core/database.module';
import { UsersModule } from './modules/users/users.module';
import { PlansModule } from './modules/plans/plans.module';
import { SubscriptionsModule } from './modules/subscriptions/subscriptions.module';
import { InvoicesModule } from './modules/invoices/invoices.module';

@Module({
  imports: [
    DatabaseModule.forRoot(),
    UsersModule,
    PlansModule,
    SubscriptionsModule,
    InvoicesModule,
  ],
})
export class AppModule {}
