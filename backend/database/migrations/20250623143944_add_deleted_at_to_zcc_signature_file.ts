import type { Knex } from "knex";

// update operation
export async function up(knex: Knex): Promise<void> {
    await knex.schema.alterTable('zcc_signature_file', (table) => {
        table.timestamp('deleted_at').nullable(); // soft delete
    });
}

// rollback operation
export async function down(knex: Knex): Promise<void> {
    await knex.schema.alterTable('zcc_signature_file', (table) => {
        table.dropColumn('deleted_at');
    });
}

