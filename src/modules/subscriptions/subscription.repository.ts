import { Token } from 'typedi';
import { Repository } from 'typeorm';
import { Subscription } from './subscription.entity';

export const SubscriptionRepositoryToken = new Token<Repository<Subscription>>('SubscriptionRepository');
