import knex from 'knex';
import * as dotenv from 'dotenv';
import type { Knex } from 'knex';

dotenv.config(); // load .env


const oldDb = knex({
    client: 'mysql2',
    connection: {
        host: process.env.OLD_DB_HOST || 'mysql',
        port: Number(process.env.OLD_DB_PORT || 3306),
        user: process.env.OLD_DB_USER || 'root',
        password: process.env.OLD_DB_PASS || 'rootpass',
        database: process.env.OLD_DB_NAME || 'zcc_tracker',
    },
});

const newDb = knex({
    client: 'mysql2',
    connection: {
        host: process.env.DB_HOST || 'mysql',
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USERNAME || 'testuser',
        password: process.env.DB_PASSWORD || 'testpassword',
        database: process.env.DB_NAME || 'new_zcc_tracker',
    },
});


// clear current database
async function clearNewDatabase(trx: Knex.Transaction) {
    const tables = [
        'zcc_metadata',
        'zcc_netapp',
        'zcc_secondary_file_xref',
        'zcc_signature_file',
        'zcc_file',
    ];
    for (const table of tables) {
        await trx(table).del();
        console.log(`Cleared table: ${table}`);
    }
}

async function migrate() {

    // open transaction management
    const trx = await newDb.transaction();

    try {

        await clearNewDatabase(trx);
        console.log('Start a transaction...');
        console.log('Starting ETL...');

        // ---------------------------------
        // 1) Migrate datafiles -> zcc_file
        // ---------------------------------
        const oldFiles = await oldDb('datafiles').select();

        for (const row of oldFiles) {
            await trx('zcc_file').insert({
                id: row.file_id,
                name: row.filename,
                type: row.filetype,
                md5: row.md5,
                size: row.filesize,
                patient_id: row.patient_id,
                biosample_id: row.sample_id,
                ref_genome: row.ref_genome,
                is_hidden: row.is_hidden ?? false,
                updated_at: row.updated_at,
                created_at: row.updated_at,

            });


            // move sample_type field to metadata table
            if (row.sample_type) {
                await trx('zcc_metadata').insert({
                    file_id: row.file_id,
                    key: 'sample_type',
                    value: row.sample_type
                });
            }
        }
        console.log(`Migrated ${oldFiles.length} rows from datafiles to zcc_file`);

        // ---------------------------------
        // 2) Migrate netapp -> zcc_netapp
        // ---------------------------------
        const oldNetapp = await oldDb('netapp').select();
        for (const row of oldNetapp) {
            await trx('zcc_netapp').insert({
                file_id: row.file_id,
                key: row.key,
                bucket: row.bucket,
                etag: row.etag,
            });
        }
        console.log(`Migrated ${oldNetapp.length} rows from netapp to zcc_netapp`);

        // ---------------------------------
        // 3) Migrate secondary_files -> zcc_secondary_file_xref
        // ---------------------------------
        const oldXref = await oldDb('secondary_files').select();
        for (const row of oldXref) {
            await trx('zcc_secondary_file_xref').insert({
                primary_file_id: row.primary_file_id,
                secondary_file_id: row.secondary_file_id,
            });
        }
        console.log(`Migrated ${oldXref.length} rows from secondary_files to zcc_secondary_file_xref`);

        // ---------------------------------
        // 4) Migrate zcc_zd_* -> zcc_metadata
        // ---------------------------------
        const zccTables = [
            'zcc_zd_bam',
            'zcc_zd_circos',
            'zcc_zd_fusion',
            'zcc_zd_hts',
            'zcc_zd_linx',
            'zcc_zd_methylation',
            'zcc_zd_methylation_genes',
            'zcc_zd_mutsig',
            'zcc_zd_qc',
            'zcc_zd_reports',
            'zcc_zd_rna_classifier',
            'zcc_zd_rna_seq',
            'zcc_zd_tsv',
        ];

        for (const table of zccTables) {

            const rows = await oldDb(table).select();

            // Use the suffix of the table name as the prefix for metadata keys (zcc_zd_circos => circos)
            const prefix = table.replace('zcc_zd_', '');

            for (const row of rows) {
                const { file_id, ...rest } = row;  // except file_id, all other fields put int rest

                for (const [key, value] of Object.entries(rest)) {
                    if (value === null || value === undefined) continue;

                    await trx('zcc_metadata').insert({
                        file_id: file_id,
                        key: `${prefix}_${key}`, //add prefix into key name
                        value: String(value),
                    });
                }
            }

            console.log(`Migrated ${rows.length} rows from ${table} to zcc_metadata`);
        }


        // ---------------------------------
        // 5) Migrate zcc_zd_signatures -> zcc_signature_file
        // ---------------------------------
        const oldSignatures = await oldDb('zcc_zd_signatures').select();
        for (const row of oldSignatures) {
            await trx('zcc_signature_file').insert({
                id: row.file_id,
                name: row.filename,
                type: null,
                md5: row.md5,
                user_id: row.user,
                netapp_key: row.key,
                netapp_bucket: row.bucket,
                netapp_etag: row.etag,
                created_at: new Date(),
                updated_at: new Date(),
            });
        }
        console.log(`Migrated ${oldSignatures.length} rows to zcc_signature_file`);

        await trx.commit(); // commit, all insertion write to database

        console.log('Commit the transaction');
        console.log('ETL completed successfully!');

    } catch (err) {
        console.error('ETL failed:', err);
        console.log('Transaction rolls back');
        await trx.rollback(); // If an error occurs, all inserts are rolled back and none of the changes are applied to the database.

    } finally {
        await oldDb.destroy(); // close old database connection
        await newDb.destroy(); // close new database connection
    }
}

// -----------------------------
// migrate!
// -----------------------------
migrate();
