import { Controller, Get, Param, Query } from '@nestjs/common';
import { PlanService } from './plan.service';

@Controller('plans')
export class PlanController {
  constructor(private readonly planService: PlanService) {}

  @Get()
  findAll(@Query('activeOnly') activeOnly?: string) {
    return this.planService.findAll(activeOnly === 'true');
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.planService.findByIdOrThrow(id);
  }
}
