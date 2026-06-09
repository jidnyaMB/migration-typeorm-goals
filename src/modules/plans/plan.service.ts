import { NotFoundException } from '@nestjs/common';
import { Inject, Service } from 'typedi';
import { Repository } from 'typeorm';
import { Plan } from './plan.entity';
import { PlanRepositoryToken } from './plan.repository';

@Service()
export class PlanService {
  constructor(
    @Inject(PlanRepositoryToken) private planRepo: Repository<Plan>,
  ) {}

  async findAll(activeOnly?: boolean): Promise<Plan[]> {
    if (activeOnly) {
      return this.planRepo.find({ where: { isActive: true } });
    }
    return this.planRepo.find();
  }

  async findById(id: string): Promise<Plan | null> {
    return this.planRepo.findOne({ where: { id } });
  }

  async findByName(name: string): Promise<Plan | null> {
    return this.planRepo.findOne({ where: { name } });
  }

  async findByIdOrThrow(id: string): Promise<Plan> {
    const plan = await this.findById(id);
    if (!plan) {
      throw new NotFoundException(`Plan with id '${id}' not found`);
    }
    return plan;
  }
}
