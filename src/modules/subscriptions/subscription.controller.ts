import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { SubscriptionService } from './subscription.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { TransitionStatusDto } from './dto/transition-status.dto';

@Controller()
export class SubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @Post('subscriptions')
  create(@Body() dto: CreateSubscriptionDto) {
    return this.subscriptionService.createSubscription(
      dto.userId,
      dto.planId,
      dto.trialDays,
    );
  }

  @Get('subscriptions/:id')
  findOne(@Param('id') id: string) {
    return this.subscriptionService.findByIdOrThrow(id);
  }

  @Get('users/:userId/subscriptions')
  findByUser(@Param('userId') userId: string) {
    return this.subscriptionService.findByUser(userId);
  }

  @Patch('subscriptions/:id/cancel')
  cancel(@Param('id') id: string) {
    return this.subscriptionService.cancelSubscription(id);
  }

  @Patch('subscriptions/:id/status')
  transitionStatus(@Param('id') id: string, @Body() dto: TransitionStatusDto) {
    return this.subscriptionService.transitionStatus(id, dto.status);
  }
}
