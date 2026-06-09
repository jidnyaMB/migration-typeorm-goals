import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePlans1700000002000 implements MigrationInterface {
  name = 'CreatePlans1700000002000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE "billing_cycle" AS ENUM ('monthly', 'yearly')
    `);

    await queryRunner.query(`
      CREATE TABLE "plans" (
        "id"           UUID         NOT NULL DEFAULT gen_random_uuid(),
        "name"         VARCHAR(100) NOT NULL,
        "display_name" VARCHAR(255) NOT NULL,
        "price_cents"  INTEGER      NOT NULL,
        "billing_cycle" "billing_cycle" NOT NULL,
        "features"     JSONB        NOT NULL DEFAULT '{}',
        "is_active"    BOOLEAN      NOT NULL DEFAULT true,
        "created_at"   TIMESTAMPTZ  NOT NULL DEFAULT now(),
        "updated_at"   TIMESTAMPTZ  NOT NULL DEFAULT now(),
        CONSTRAINT "PK_plans" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_plans_name" UNIQUE ("name")
      )
    `);

    await queryRunner.query(`
      INSERT INTO "plans" ("name", "display_name", "price_cents", "billing_cycle")
      VALUES
        ('starter',    'Starter',    900,  'monthly'),
        ('pro',        'Pro',        2900, 'monthly'),
        ('enterprise', 'Enterprise', 9900, 'monthly')
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM "plans" WHERE "name" IN ('starter', 'pro', 'enterprise')
    `);
    await queryRunner.query(`DROP TABLE "plans"`);
    await queryRunner.query(`DROP TYPE "billing_cycle"`);
  }
}
