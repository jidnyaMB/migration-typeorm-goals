import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Inject, Service } from 'typedi';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { Invoice, InvoiceLineItem, InvoiceStatus } from './invoice.entity';
import { InvoiceRepositoryToken } from './invoice.repository';
import { DataSourceToken } from '../../core/tokens';
import { Subscription } from '../subscriptions/subscription.entity';
import { SubscriptionStatus } from '../subscriptions/subscription.entity';

@Service()
export class InvoiceService {
  constructor(
    @Inject(InvoiceRepositoryToken) private invoiceRepo: Repository<Invoice>,
    @Inject(DataSourceToken) private dataSource: DataSource,
  ) {}

  async createInvoice(
    subscriptionId: string,
    amountCents: number,
    periodStart: Date,
    periodEnd: Date,
    lineItems: InvoiceLineItem[],
    queryRunner?: QueryRunner,
  ): Promise<Invoice> {
    const dueDate = new Date(periodEnd);
    const invoice = this.invoiceRepo.create({
      subscriptionId,
      amountCents,
      periodStart,
      periodEnd,
      dueDate,
      lineItems,
      status: InvoiceStatus.DRAFT,
    });

    if (queryRunner) {
      return queryRunner.manager.save(Invoice, invoice);
    }
    return this.invoiceRepo.save(invoice);
  }

  async markPaid(invoiceId: string): Promise<Invoice> {
    const invoice = await this.invoiceRepo.findOne({
      where: { id: invoiceId },
      relations: ['subscription'],
    });
    if (!invoice) {
      throw new NotFoundException(`Invoice '${invoiceId}' not found`);
    }
    if (invoice.status !== InvoiceStatus.OPEN) {
      throw new BadRequestException(
        `Invoice must be in 'open' status to mark as paid. Current: '${invoice.status}'`,
      );
    }

    const qr = this.dataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();
    try {
      invoice.status = InvoiceStatus.PAID;
      invoice.paidAt = new Date();
      await qr.manager.save(Invoice, invoice);

      if (invoice.subscription?.status === SubscriptionStatus.PAST_DUE) {
        await qr.manager.update(
          Subscription,
          { id: invoice.subscriptionId },
          { status: SubscriptionStatus.ACTIVE },
        );
      }

      await qr.commitTransaction();
      return invoice;
    } catch (err) {
      await qr.rollbackTransaction();
      throw err;
    } finally {
      await qr.release();
    }
  }

  async voidInvoice(invoiceId: string, queryRunner?: QueryRunner): Promise<Invoice> {
    const invoice = await this.invoiceRepo.findOne({ where: { id: invoiceId } });
    if (!invoice) {
      throw new NotFoundException(`Invoice '${invoiceId}' not found`);
    }
    if (invoice.status === InvoiceStatus.PAID) {
      throw new BadRequestException(`Cannot void a paid invoice`);
    }

    invoice.status = InvoiceStatus.VOID;

    if (queryRunner) {
      return queryRunner.manager.save(Invoice, invoice);
    }
    return this.invoiceRepo.save(invoice);
  }

  async findBySubscription(subscriptionId: string): Promise<Invoice[]> {
    return this.invoiceRepo.find({ where: { subscriptionId } });
  }

  async findOpenInvoices(): Promise<Invoice[]> {
    return this.invoiceRepo.find({ where: { status: InvoiceStatus.OPEN } });
  }

  async findById(id: string): Promise<Invoice | null> {
    return this.invoiceRepo.findOne({ where: { id } });
  }

  async findByIdOrThrow(id: string): Promise<Invoice> {
    const invoice = await this.findById(id);
    if (!invoice) {
      throw new NotFoundException(`Invoice '${id}' not found`);
    }
    return invoice;
  }
}
