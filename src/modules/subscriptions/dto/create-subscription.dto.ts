import { IsInt, IsOptional, IsUUID, Max, Min } from 'class-validator';

export class CreateSubscriptionDto {
  @IsUUID()
  userId!: string;

  @IsUUID()
  planId!: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(90)
  trialDays?: number;
}
