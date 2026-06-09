import { IsEnum } from 'class-validator';
import { SubscriptionStatus } from '../subscription.entity';

export class TransitionStatusDto {
  @IsEnum(SubscriptionStatus)
  status!: SubscriptionStatus;
}
