import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddIndexesAndConstraints1700000005000 implements MigrationInterface {
  name = 'AddIndexesAndConstraints1700000005000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE INDEX "idx_subscriptions_user_id"   ON "subscriptions" ("user_id")
    `);
    await queryRunner.query(`
      CREATE INDEX "idx_subscriptions_status"    ON "subscriptions" ("status")
    `);
    await queryRunner.query(`
      CREATE INDEX "idx_invoices_subscription_id" ON "invoices" ("subscription_id")
    `);
    await queryRunner.query(`
      CREATE INDEX "idx_invoices_status"          ON "invoices" ("status")
    `);
    await queryRunner.query(`
      CREATE INDEX "idx_invoices_due_date"        ON "invoices" ("due_date")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "idx_invoices_due_date"`);
    await queryRunner.query(`DROP INDEX "idx_invoices_status"`);
    await queryRunner.query(`DROP INDEX "idx_invoices_subscription_id"`);
    await queryRunner.query(`DROP INDEX "idx_subscriptions_status"`);
    await queryRunner.query(`DROP INDEX "idx_subscriptions_user_id"`);
  }
}
