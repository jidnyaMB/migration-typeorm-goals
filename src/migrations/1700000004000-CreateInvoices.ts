import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateInvoices1700000004000 implements MigrationInterface {
  name = 'CreateInvoices1700000004000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE "invoice_status" AS ENUM (
        'draft', 'open', 'paid', 'void', 'uncollectible'
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "invoices" (
        "id"              UUID             NOT NULL DEFAULT gen_random_uuid(),
        "subscription_id" UUID             NOT NULL,
        "amount_cents"    INTEGER          NOT NULL,
        "status"          "invoice_status" NOT NULL DEFAULT 'draft',
        "due_date"        DATE             NOT NULL,
        "paid_at"         TIMESTAMPTZ,
        "period_start"    TIMESTAMPTZ      NOT NULL,
        "period_end"      TIMESTAMPTZ      NOT NULL,
        "line_items"      JSONB            NOT NULL DEFAULT '[]',
        "created_at"      TIMESTAMPTZ      NOT NULL DEFAULT now(),
        "updated_at"      TIMESTAMPTZ      NOT NULL DEFAULT now(),
        CONSTRAINT "PK_invoices" PRIMARY KEY ("id"),
        CONSTRAINT "FK_invoices_subscription" FOREIGN KEY ("subscription_id")
          REFERENCES "subscriptions" ("id") ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "invoices"`);
    await queryRunner.query(`DROP TYPE "invoice_status"`);
  }
}
