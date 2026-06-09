import { Token } from 'typedi';
import { Repository } from 'typeorm';
import { Plan } from './plan.entity';

export const PlanRepositoryToken = new Token<Repository<Plan>>('PlanRepository');
