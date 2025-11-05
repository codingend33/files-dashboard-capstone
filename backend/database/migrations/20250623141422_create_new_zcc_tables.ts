import type { Knex } from "knex";

// update operation
export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable('zcc_file', (table) => {
        table.uuid('id').primary();
        table.string('name', 500);
        table.string('type', 255);
        table.string('md5', 32);
        table.bigInteger('size');
        table.string('patient_id', 255);
        table.string('biosample_id', 255);
        table.string('ref_genome', 100);
        table.boolean('is_hidden').defaultTo(false);
        table.timestamps(true, true); //auto generate created_at and updated_at
        table.timestamp('deleted_at').nullable(); // soft delete
    });

    await knex.schema.createTable('zcc_netapp', (table) => {
        table.uuid('file_id').primary();
        table.string('key', 255);
        table.string('bucket', 64);
        table.string('etag', 45);
        table.foreign('file_id').references('id').inTable('zcc_file').onDelete('CASCADE');

    });

    await knex.schema.createTable('zcc_metadata', (table) => {
        table.increments('id').primary();
        table.uuid('file_id');
        table.string('key');
        table.text('value');
        table.foreign('file_id').references('id').inTable('zcc_file').onDelete('CASCADE');

    });

    await knex.schema.createTable('zcc_secondary_file_xref', (table) => {
        table.uuid('primary_file_id');
        table.uuid('secondary_file_id');
        // Composite Primary Key
        table.primary(['primary_file_id', 'secondary_file_id']);

        // FK1
        table.foreign('primary_file_id').references('id').inTable('zcc_file').onDelete('CASCADE');

        // FK2
        table.foreign('secondary_file_id').references('id').inTable('zcc_file').onDelete('CASCADE');
    });

    await knex.schema.createTable('zcc_signature_file', (table) => {
        table.uuid('id').primary();
        table.string('name', 255);
        table.string('type', 255);
        table.string('md5', 32);
        table.string('user_id', 255);
        table.string('netapp_key', 255);
        table.string('netapp_bucket', 255);
        table.string('netapp_etag', 255);
        table.timestamps(true, true);
    });
}

// rollback operation
export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTableIfExists('zcc_signature_file');
    await knex.schema.dropTableIfExists('zcc_secondary_file_xref');
    await knex.schema.dropTableIfExists('zcc_metadata');
    await knex.schema.dropTableIfExists('zcc_netapp');
    await knex.schema.dropTableIfExists('zcc_file');
}

