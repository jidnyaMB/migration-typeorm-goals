import { Module } from '@nestjs/common';
import { TypediModule } from '../../core/typedi.module';
import { PlanService } from './plan.service';
import { PlanController } from './plan.controller';

@Module({
  imports: [TypediModule.forFeature([PlanService])],
  controllers: [PlanController],
})
export class PlansModule {}
