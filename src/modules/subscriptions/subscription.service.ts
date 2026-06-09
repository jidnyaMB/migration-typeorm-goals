import {
  BadRequestException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Inject, Service } from 'typedi';
import { DataSource, Repository } from 'typeorm';
import { Subscription, SubscriptionStatus } from './subscription.entity';
import { SubscriptionRepositoryToken } from './subscription.repository';
import { DataSourceToken } from '../../core/tokens';
import { PlanService } from '../plans/plan.service';
import { InvoiceService } from '../invoices/invoice.service';
import { Invoice } from '../invoices/invoice.entity';
import { InvoiceStatus } from '../invoices/invoice.entity';

const VALID_TRANSITIONS: Record<SubscriptionStatus, SubscriptionStatus[]> = {
  [SubscriptionStatus.TRIALING]: [SubscriptionStatus.ACTIVE],
  [SubscriptionStatus.ACTIVE]: [SubscriptionStatus.PAST_DUE, SubscriptionStatus.CANCELLED],
  [SubscriptionStatus.PAST_DUE]: [SubscriptionStatus.ACTIVE, SubscriptionStatus.CANCELLED],
  [SubscriptionStatus.CANCELLED]: [],
  [SubscriptionStatus.PAUSED]: [SubscriptionStatus.ACTIVE],
};

@Service()
export class SubscriptionService {
  constructor(
    @Inject(SubscriptionRepositoryToken) private subRepo: Repository<Subscription>,
    @Inject(DataSourceToken) private dataSource: DataSource,
    private planService: PlanService,
    private invoiceService: InvoiceService,
  ) {}

  async createSubscription(
    userId: string,
    planId: string,
    trialDays?: number,
  ): Promise<Subscription> {
    const plan = await this.planService.findByIdOrThrow(planId);
    if (!plan.isActive) {
      throw new UnprocessableEntityException(
        `Plan '${plan.name}' is not active and cannot be subscribed to`,
      );
    }

    const now = new Date();
    const periodStart = now;
    const periodEnd = new Date(now);
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    const hasTrial = trialDays !== undefined && trialDays > 0;
    const status = hasTrial ? SubscriptionStatus.TRIALING : SubscriptionStatus.ACTIVE;

    const trialEndsAt = hasTrial
      ? new Date(now.getTime() + trialDays * 24 * 60 * 60 * 1000)
      : null;

    const qr = this.dataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();
    try {
      const subscription = qr.manager.create(Subscription, {
        userId,
        planId,
        status,
        currentPeriodStart: periodStart,
        currentPeriodEnd: periodEnd,
        trialEndsAt,
        cancelledAt: null,
      });
      const saved = await qr.manager.save(Subscription, subscription);

      if (!hasTrial) {
        const lineItems = [
          {
            description: `${plan.displayName} subscription`,
            quantity: 1,
            unitAmountCents: plan.priceCents,
          },
        ];
        await this.invoiceService.createInvoice(
          saved.id,
          plan.priceCents,
          periodStart,
          periodEnd,
          lineItems,
          qr,
        );
      }

      await qr.commitTransaction();
      return saved;
    } catch (err) {
      await qr.rollbackTransaction();
      throw err;
    } finally {
      await qr.release();
    }
  }

  async cancelSubscription(subscriptionId: string): Promise<Subscription> {
    const subscription = await this.subRepo.findOne({ where: { id: subscriptionId } });
    if (!subscription) {
      throw new NotFoundException(`Subscription '${subscriptionId}' not found`);
    }

    const cancellableStatuses: SubscriptionStatus[] = [
      SubscriptionStatus.ACTIVE,
      SubscriptionStatus.PAST_DUE,
    ];
    if (!cancellableStatuses.includes(subscription.status)) {
      throw new BadRequestException(
        `Cannot cancel a subscription in status '${subscription.status}'. Allowed: ${cancellableStatuses.join(', ')}`,
      );
    }

    const qr = this.dataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();
    try {
      subscription.status = SubscriptionStatus.CANCELLED;
      subscription.cancelledAt = new Date();
      await qr.manager.save(Subscription, subscription);

      const openInvoices = await qr.manager.find(Invoice, {
        where: { subscriptionId, status: InvoiceStatus.OPEN },
      });
      for (const invoice of openInvoices) {
        invoice.status = InvoiceStatus.VOID;
        await qr.manager.save(Invoice, invoice);
      }

      await qr.commitTransaction();
      return subscription;
    } catch (err) {
      await qr.rollbackTransaction();
      throw err;
    } finally {
      await qr.release();
    }
  }

  async transitionStatus(
    subscriptionId: string,
    newStatus: SubscriptionStatus,
  ): Promise<Subscription> {
    const subscription = await this.subRepo.findOne({ where: { id: subscriptionId } });
    if (!subscription) {
      throw new NotFoundException(`Subscription '${subscriptionId}' not found`);
    }

    const allowed = VALID_TRANSITIONS[subscription.status];
    if (!allowed.includes(newStatus)) {
      throw new BadRequestException(
        `Invalid status transition from '${subscription.status}' to '${newStatus}'. ` +
          `Allowed transitions: ${allowed.length > 0 ? allowed.join(', ') : 'none'}`,
      );
    }

    subscription.status = newStatus;
    if (newStatus === SubscriptionStatus.CANCELLED) {
      subscription.cancelledAt = new Date();
    }
    return this.subRepo.save(subscription);
  }

  async findByUser(userId: string): Promise<Subscription[]> {
    return this.subRepo.find({ where: { userId } });
  }

  async findById(id: string): Promise<Subscription | null> {
    return this.subRepo.findOne({ where: { id } });
  }

  async findByIdOrThrow(id: string): Promise<Subscription> {
    const sub = await this.findById(id);
    if (!sub) {
      throw new NotFoundException(`Subscription '${id}' not found`);
    }
    return sub;
  }
}
