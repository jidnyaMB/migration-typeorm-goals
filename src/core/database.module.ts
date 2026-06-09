import { DynamicModule, Module } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Container } from 'typedi';
import { AppDataSource } from '../migrations/data-source';
import { registerRepository } from './typeorm-typedi.factory';
import { DataSourceToken } from './tokens';
import { User } from '../modules/users/user.entity';
import { Plan } from '../modules/plans/plan.entity';
import { Subscription } from '../modules/subscriptions/subscription.entity';
import { Invoice } from '../modules/invoices/invoice.entity';
import { UserRepositoryToken } from '../modules/users/user.repository';
import { PlanRepositoryToken } from '../modules/plans/plan.repository';
import { SubscriptionRepositoryToken } from '../modules/subscriptions/subscription.repository';
import { InvoiceRepositoryToken } from '../modules/invoices/invoice.repository';

@Module({})
export class DatabaseModule {
  static forRoot(): DynamicModule {
    return {
      module: DatabaseModule,
      global: true,
      providers: [
        {
          provide: DataSource,
          useFactory: async () => {
            const ds = AppDataSource;
            await ds.initialize();

            // Register all repositories + DataSource into TypeDI here,
            // synchronously after initialize(), so they are available before
            // any TypediModule.forFeature useFactory runs.
            registerRepository(ds, User, UserRepositoryToken);
            registerRepository(ds, Plan, PlanRepositoryToken);
            registerRepository(ds, Subscription, SubscriptionRepositoryToken);
            registerRepository(ds, Invoice, InvoiceRepositoryToken);
            Container.set(DataSourceToken, ds);

            return ds;
          },
        },
      ],
      exports: [DataSource],
    };
  }
}
