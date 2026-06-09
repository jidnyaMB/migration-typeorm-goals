import 'reflect-metadata';
import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import { User } from '../modules/users/user.entity';
import { Plan } from '../modules/plans/plan.entity';
import { Subscription } from '../modules/subscriptions/subscription.entity';
import { Invoice } from '../modules/invoices/invoice.entity';
import { CreateUsers1700000001000 } from './1700000001000-CreateUsers';
import { CreatePlans1700000002000 } from './1700000002000-CreatePlans';
import { CreateSubscriptions1700000003000 } from './1700000003000-CreateSubscriptions';
import { CreateInvoices1700000004000 } from './1700000004000-CreateInvoices';
import { AddIndexesAndConstraints1700000005000 } from './1700000005000-AddIndexesAndConstraints';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  entities: [User, Plan, Subscription, Invoice],
  migrations: [
    CreateUsers1700000001000,
    CreatePlans1700000002000,
    CreateSubscriptions1700000003000,
    CreateInvoices1700000004000,
    AddIndexesAndConstraints1700000005000,
  ],
  synchronize: false,
  logging: ['migration'],
});
