import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSubscriptions1700000003000 implements MigrationInterface {
  name = 'CreateSubscriptions1700000003000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE "subscription_status" AS ENUM (
        'trialing', 'active', 'past_due', 'cancelled', 'paused'
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "subscriptions" (
        "id"                   UUID                  NOT NULL DEFAULT gen_random_uuid(),
        "user_id"              UUID                  NOT NULL,
        "plan_id"              UUID                  NOT NULL,
        "status"               "subscription_status" NOT NULL DEFAULT 'trialing',
        "current_period_start" TIMESTAMPTZ           NOT NULL,
        "current_period_end"   TIMESTAMPTZ           NOT NULL,
        "cancelled_at"         TIMESTAMPTZ,
        "trial_ends_at"        TIMESTAMPTZ,
        "created_at"           TIMESTAMPTZ           NOT NULL DEFAULT now(),
        "updated_at"           TIMESTAMPTZ           NOT NULL DEFAULT now(),
        CONSTRAINT "PK_subscriptions" PRIMARY KEY ("id"),
        CONSTRAINT "FK_subscriptions_user" FOREIGN KEY ("user_id")
          REFERENCES "users" ("id") ON DELETE CASCADE,
        CONSTRAINT "FK_subscriptions_plan" FOREIGN KEY ("plan_id")
          REFERENCES "plans" ("id") ON DELETE RESTRICT
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "subscriptions"`);
    await queryRunner.query(`DROP TYPE "subscription_status"`);
  }
}
