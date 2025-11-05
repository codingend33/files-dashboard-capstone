import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../app.module';
import * as path from 'path';
import { KNEX_CONNECTION } from '../../Knex/constants';
import { Knex } from 'knex';

describe('FilesUpdateController (e2e)', () => {
  let app: INestApplication;
  let createdFileId: string;
  /**
   * This E2E test suite verifies the update functionalities of the FilesUpdateController:
   *
   * 1. `PATCH /files/:id/` – Update only the file's metadata (partial update).  
   *    - Accepts a JSON body containing fields like `metadata`, `patientId`, etc.
   *    - Returns `{ success: true, fileId }` on success.
   *
   * 2. `PUT /files/:id/upload` – Replace the file and update all metadata.  
   *    - Expects a multipart/form-data request containing:
   *        - `metadata`: JSON string of updated metadata.
   *        - `file`: The new file to replace the old one.
   *        - `signatureFile` (optional): Signature file to associate with the file.
   *    - Returns `{ success: true, fileId }` on success.
   *
   * Test Notes:
   * - A file is first created via `POST /files/metadata` in `beforeAll()` to obtain a `fileId` for updates.
   * - `PATCH` verifies partial metadata updates without uploading a new file.
   * - `PUT` verifies full file replacement with updated metadata and an optional signature file.
   * - Successful responses should include the original `fileId` to confirm the update.
   */

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    const createRes = await request(app.getHttpServer())
      .post('/files/metadata')
      .send({
        name: 'originalfile',
        size: 1024,
        type: 'txt',
        md5: 'aaa111',
        refGenome: 'hg38',
        patientId: 'P001',
        biosampleId: 'B001',
        metadata: { platform: 'test' },
      })
      .expect(201);

    createdFileId = createRes.body.fileId;
  });

  afterAll(async () => {
    const knex = app.get<Knex>(KNEX_CONNECTION);
    await knex.destroy();
    await app.close();
  });

  it('PATCH /files/:id/ should update metadata only', async () => {
    const patchData = {
      metadata: { platform: 'patched' },
      patientId: 'P999',
    };

    const res = await request(app.getHttpServer())
      .patch(`/files/${createdFileId}/`)
      .send(patchData)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.fileId).toBe(createdFileId);
  });

  it('PUT /files/:id/upload should replace file and update metadata', async () => {
    const metadata = {
      md5: 'updated-md5',
      refGenome: 'hg19',
      patientId: 'P002',
      biosampleId: 'B002',
      metadata: { version: 'v2' },
      signature: {
        md5: 'sig-new',
        userId: 'user-002',
      },
    };

    const testFilePath = path.join(__dirname, 'testupload.txt');
    const signatureFilePath = path.join(__dirname, 'sig-update.json');

    const res = await request(app.getHttpServer())
      .put(`/files/${createdFileId}/upload`)
      .field('metadata', JSON.stringify(metadata))
      .attach('file', testFilePath)
      .attach('signatureFile', signatureFilePath)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.fileId).toBe(createdFileId);
  });
});
