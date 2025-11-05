import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../app.module';
import { ResponseInterceptor } from '../../../Interceptors/response.interceptor';
import { GlobalExceptionFilter } from '../../../Errors/global-exception.filter';
import { KNEX_CONNECTION } from '../../Knex/constants';
import { Knex } from 'knex';

describe('PatientsController (Integration)', () => {
    let app: INestApplication;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
        app.useGlobalFilters(new GlobalExceptionFilter());
        app.useGlobalInterceptors(new ResponseInterceptor());
        await app.init();
    });

    afterAll(async () => {
        const knex = app.get<Knex>(KNEX_CONNECTION);
        await knex.destroy();
        await app.close();
    });

    describe('GET /patients/files/summary', () => {
        it('should return summary list with pagination', async () => {
            const res = await request(app.getHttpServer())
                .get('/patients/files/summary')
                .query({ page: 1, pageSize: 10, search: 'zccs7u2m43Vr' }) //
                .expect(200);

            expect(res.body.success).toBe(true);
            expect(res.body.data).toHaveProperty('totalPatientsCount');
            expect(Array.isArray(res.body.data.summaries)).toBe(true);
        });

        it('should return 400 on invalid page param', async () => {
            const res = await request(app.getHttpServer())
                .get('/patients/files/summary')
                .query({ page: -1 })
                .expect(400);

            expect(res.body.success).toBe(false);
        });

        it('GET /patients/files/summary should handle empty dataTypes array safely', async () => {
            const res = await request(app.getHttpServer())
                .get('/patients/files/summary')
                .query({
                    page: 1,
                    pageSize: 10,
                    dataTypes: [],
                })
                .expect(200);

            expect(res.body.success).toBe(true);
            expect(res.body.data).toHaveProperty('totalPatientsCount');
            expect(res.body.data).toHaveProperty('summaries');
            expect(Array.isArray(res.body.data.summaries)).toBe(true);
        });

    });

    describe('GET /patients/:patientId/files', () => {
        it('should return files for valid patientId', async () => {
            const res = await request(app.getHttpServer())
                .get('/patients/zccs7u2m43Vr/files')
                .query({ page: 1, pageSize: 5 })
                .expect(200);

            expect(res.body.success).toBe(true);
            expect(res.body.data).toHaveProperty('totalFileCount');
            expect(Array.isArray(res.body.data.files)).toBe(true);
        });

        it('should return 404 for non-existing patientId', async () => {
            await request(app.getHttpServer())
                .get('/patients/INVALID123/files')
                .expect(404);
        });

        it('GET /patients/:patientId/files should handle empty dataTypes array safely', async () => {
            const res = await request(app.getHttpServer())
                .get('/patients/zccs7u2m43Vr/files')
                .query({
                    page: 1,
                    pageSize: 10,
                    dataTypes: [],
                })
                .expect(200);

            expect(res.body.success).toBe(true);
            expect(res.body.data).toHaveProperty('totalFileCount');
            expect(res.body.data).toHaveProperty('files');
            expect(Array.isArray(res.body.data.files)).toBe(true);
        });
    });
});
