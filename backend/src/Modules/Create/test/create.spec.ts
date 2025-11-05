import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../app.module';
import * as path from 'path';
import { KNEX_CONNECTION } from '../../Knex/constants';
import { Knex } from 'knex';

describe('FilesController (e2e)', () => {
  let app: INestApplication;
  /**
   * This E2E test suite verifies two main functionalities of the FilesController:
   * 1. `/files/metadata (POST)` – Save file metadata only, without uploading a file.
   * 2. `/files/upload (POST)` – Upload a file and save its metadata, including an optional signature file.
   *
   * Test Notes:
   * - `/files/metadata` expects a JSON body and returns `{ success: true, fileId }`.
   * - `/files/upload` expects a multipart/form-data request containing:
   *    - `metadata`: JSON string for file metadata.
   *    - `file`: The actual file to be uploaded.
   *    - `signatureFile`: Optional file for signature data.
   * - Both endpoints should return `201` and include a `fileId` in the response.
   */

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();
  });

  afterAll(async () => {
    const knex = app.get<Knex>(KNEX_CONNECTION);
    await knex.destroy();
    await app.close();
  });

  it('/files/metadata (POST) should save metadata only', async () => {
    const metadata = {
      name: 'testmetadata01',
      size: 2048,
      type: 'json',
      md5: 'abc123',
      refGenome: 'hg38',
      patientId: 'P001',
      biosampleId: 'B001',
      metadata: {
        platform: 'testmetadata01',
      },
    };

    const res = await request(app.getHttpServer())
      .post('/files/metadata')
      .send(metadata)
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.fileId).toBeDefined();
  });

  it('/files/upload (POST) should upload file and save metadata', async () => {
    const metadata = {
      md5: 'abc321',
      refGenome: 'hg38',
      patientId: 'P001',
      biosampleId: 'B001',
      metadata: {
        platform: 'Illumina',
      },
      signature: {
        md5: 'sig-md5',
        userId: 'user-001'
      },
    };

    const testFilePath = path.join(__dirname, 'testupload.txt');
    const signatureFilePath = path.join(__dirname, 'sig-update.json');

    const res = await request(app.getHttpServer())
      .post('/files/upload')
      .field('metadata', JSON.stringify(metadata))
      .attach('file', testFilePath)
      .attach('signatureFile', signatureFilePath)
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.fileId).toBeDefined();
  });
});
