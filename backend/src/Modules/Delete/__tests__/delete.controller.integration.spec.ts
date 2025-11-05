// src/Modules/Delete/__tests__/delete.controller.integration.spec.ts

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { DeleteController } from '../Delete.controller';
import { DeleteService } from '../Delete.service';
import { DomainError, DomainErrorKey } from 'src/Errors/Domain.error';
import { GlobalExceptionFilter } from 'src/Errors/global-exception.filter';
import { ResponseInterceptor } from 'src/Interceptors/response.interceptor';
import {
  TEST_FILE_ID,
  TEST_NONEXISTENT_FILE_ID,
  TEST_METADATA_KEY,
} from './test-data';

describe('DeleteController - Integration Tests', () => {
  let app: INestApplication;
  let mockDeleteService: jest.Mocked<DeleteService>;

  beforeEach(async () => {
    mockDeleteService = {
      softDeleteFile: jest.fn(),
      deleteS3FileRecord: jest.fn(),
      deleteMetadata: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [DeleteController],
      providers: [
        {
          provide: DeleteService,
          useValue: mockDeleteService,
        },
      ],
    }).compile();

    app = module.createNestApplication();
    
    // Configure global pipes, filters and interceptors to simulate real application environment
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new GlobalExceptionFilter());
    app.useGlobalInterceptors(new ResponseInterceptor());

    await app.init();
  });

  afterEach(async () => {
    jest.clearAllMocks();
    await app.close();
  });

  describe('DELETE /DELETE/files/:fileId - softDeleteFile', () => {
    const endpoint = `/DELETE/files/${TEST_FILE_ID}`;

    it('should successfully soft delete file and return standard response format', async () => {
      // Prepare test data
      mockDeleteService.softDeleteFile.mockResolvedValue(true);

      // Execute test
      const response = await request(app.getHttpServer())
        .delete(endpoint)
        .expect(200);

      // Verify response format (wrapped by ResponseInterceptor)
      expect(response.body).toEqual({
        success: true,
        data: {
          success: true,
          message: `File with ID ${TEST_FILE_ID} has been deleted successfully`,
        },
      });

      // Verify service call
      expect(mockDeleteService.softDeleteFile).toHaveBeenCalledWith(TEST_FILE_ID);
      expect(mockDeleteService.softDeleteFile).toHaveBeenCalledTimes(1);
    });

    it('should return 500 error when throwing DomainError', async () => {
      // Prepare test data
      const domainError = new DomainError('File not found', DomainErrorKey.NOT_FOUND);
      mockDeleteService.softDeleteFile.mockRejectedValue(domainError);

      // Execute test - DomainError will be treated as generic error and return 500
      const response = await request(app.getHttpServer())
        .delete(`/DELETE/files/${TEST_NONEXISTENT_FILE_ID}`)
        .expect(500);

      // Verify error response format (handled by GlobalExceptionFilter)
      expect(response.body).toMatchObject({
        success: false,
        statusCode: 500,
        message: 'File not found',
        timestamp: expect.any(String),
        path: `/DELETE/files/${TEST_NONEXISTENT_FILE_ID}`,
      });
    });

    it('should return 500 error when service layer throws generic Error', async () => {
      // Prepare test data
      mockDeleteService.softDeleteFile.mockRejectedValue(new Error('Database connection failed'));

      // Execute test
      const response = await request(app.getHttpServer())
        .delete(endpoint)
        .expect(500);

      // Verify error response format
      expect(response.body).toMatchObject({
        success: false,
        statusCode: 500,
        message: 'Database connection failed',
        timestamp: expect.any(String),
        path: endpoint,
      });
    });

    it('should validate fileId parameter format', async () => {
      // Test invalid UUID format
      const invalidFileId = 'invalid-file-id';
      
      const response = await request(app.getHttpServer())
        .delete(`/DELETE/files/${invalidFileId}`)
        .expect(200); // Note: This interface has no UUID validation, so returns 200

      // Verify service is still called
      expect(mockDeleteService.softDeleteFile).toHaveBeenCalledWith(invalidFileId);
    });

    it('should handle empty fileId parameter', async () => {
      // Test empty fileId
      const response = await request(app.getHttpServer())
        .delete('/DELETE/files/')
        .expect(404); // Route mismatch, returns 404

      // Verify service was not called
      expect(mockDeleteService.softDeleteFile).not.toHaveBeenCalled();
    });
  });

  describe('DELETE /DELETE/files/:fileId/s3 - deleteS3FileRecord', () => {
    const endpoint = `/DELETE/files/${TEST_FILE_ID}/s3`;

    it('should successfully delete S3 file record', async () => {
      // Prepare test data
      mockDeleteService.deleteS3FileRecord.mockResolvedValue(true);

      // Execute test
      const response = await request(app.getHttpServer())
        .delete(endpoint)
        .expect(200);

      // Verify response format
      expect(response.body).toEqual({
        success: true,
        data: {
          success: true,
          message: `S3 file with ID ${TEST_FILE_ID} has been deleted successfully`,
        },
      });

      // Verify service call
      expect(mockDeleteService.deleteS3FileRecord).toHaveBeenCalledWith(TEST_FILE_ID);
    });

    it('should return 500 error when throwing DomainError', async () => {
      // Prepare test data
      const domainError = new DomainError('S3 file not found', DomainErrorKey.NOT_FOUND);
      mockDeleteService.deleteS3FileRecord.mockRejectedValue(domainError);

      // Execute test
      const response = await request(app.getHttpServer())
        .delete(endpoint)
        .expect(500);

      // Verify error response
      expect(response.body.message).toBe('S3 file not found');
    });

    it('should return 500 error when S3 deletion fails', async () => {
      // Prepare test data
      mockDeleteService.deleteS3FileRecord.mockRejectedValue(new Error('S3 service unavailable'));

      // Execute test
      const response = await request(app.getHttpServer())
        .delete(endpoint)
        .expect(500);

      // Verify error response
      expect(response.body.message).toBe('S3 service unavailable');
    });
  });

  describe('DELETE /DELETE/files/:fileId/metadata - deleteMetadata', () => {
    const endpoint = `/DELETE/files/${TEST_FILE_ID}/metadata`;

    it('should successfully delete metadata record', async () => {
      // Prepare test data
      mockDeleteService.deleteMetadata.mockResolvedValue(true);

      // Execute test
      const response = await request(app.getHttpServer())
        .delete(endpoint)
        .query({ key: TEST_METADATA_KEY })
        .expect(200);

      // Verify response format
      expect(response.body).toEqual({
        success: true,
        data: {
          success: true,
          message: `Metadata record with key '${TEST_METADATA_KEY}' for file ID ${TEST_FILE_ID} has been deleted successfully`,
        },
      });

      // Verify service call
      expect(mockDeleteService.deleteMetadata).toHaveBeenCalledWith(TEST_FILE_ID, TEST_METADATA_KEY);
    });

    it('should allow requests without key parameter', async () => {
      // Prepare test data
      mockDeleteService.deleteMetadata.mockResolvedValue(true);

      // Execute test - no key parameter provided, will pass undefined
      const response = await request(app.getHttpServer())
        .delete(endpoint)
        .expect(200);

      // Verify service is called with undefined key parameter
      expect(mockDeleteService.deleteMetadata).toHaveBeenCalledWith(TEST_FILE_ID, undefined);
    });

    it('should validate key parameter as string', async () => {
      // Prepare test data
      mockDeleteService.deleteMetadata.mockResolvedValue(true);

      // Execute test - key as empty string
      const response = await request(app.getHttpServer())
        .delete(endpoint)
        .query({ key: '' })
        .expect(200); // Empty string is still a valid string

      // Verify service is called
      expect(mockDeleteService.deleteMetadata).toHaveBeenCalledWith(TEST_FILE_ID, '');
    });

    it('should handle special characters in key', async () => {
      // Prepare test data
      const specialKey = 'key with spaces & special chars!@#';
      mockDeleteService.deleteMetadata.mockResolvedValue(true);

      // Execute test
      const response = await request(app.getHttpServer())
        .delete(endpoint)
        .query({ key: specialKey })
        .expect(200);

      // Verify service call
      expect(mockDeleteService.deleteMetadata).toHaveBeenCalledWith(TEST_FILE_ID, specialKey);
    });

    it('should return 500 error when throwing DomainError', async () => {
      // Prepare test data
      const domainError = new DomainError('Metadata not found', DomainErrorKey.NOT_FOUND);
      mockDeleteService.deleteMetadata.mockRejectedValue(domainError);

      // Execute test
      const response = await request(app.getHttpServer())
        .delete(endpoint)
        .query({ key: 'nonexistent-key' })
        .expect(500);

      // Verify error response
      expect(response.body.message).toBe('Metadata not found');
    });

    it('should handle multiple query parameters', async () => {
      // Prepare test data
      mockDeleteService.deleteMetadata.mockResolvedValue(true);

      // Execute test - provide multiple query parameters, but only use key
      const response = await request(app.getHttpServer())
        .delete(endpoint)
        .query({ 
          key: TEST_METADATA_KEY,
          extraParam: 'should-be-ignored' 
        })
        .expect(200);

      // Verify only key parameter is used
      expect(mockDeleteService.deleteMetadata).toHaveBeenCalledWith(TEST_FILE_ID, TEST_METADATA_KEY);
    });
  });

  describe('Error handling and edge cases', () => {
    it('should treat all DomainErrors as 500 errors', async () => {
      const errorCases = [
        { errorKey: DomainErrorKey.BAD_REQUEST, message: 'Bad request' },
        { errorKey: DomainErrorKey.NOT_FOUND, message: 'Not found' },
        { errorKey: DomainErrorKey.CONFLICT, message: 'Conflict' },
        { errorKey: DomainErrorKey.INTERNAL, message: 'Internal error' },
      ];

      for (const errorCase of errorCases) {
        const domainError = new DomainError(errorCase.message, errorCase.errorKey);
        mockDeleteService.softDeleteFile.mockRejectedValue(domainError);

        const response = await request(app.getHttpServer())
          .delete(`/DELETE/files/${TEST_FILE_ID}`)
          .expect(500);

        expect(response.body.statusCode).toBe(500);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe(errorCase.message);

        jest.clearAllMocks();
      }
    });

    it('should handle undefined and null error messages', async () => {
      // Test error object without message
      const errorWithoutMessage = { someProperty: 'value' };
      mockDeleteService.softDeleteFile.mockRejectedValue(errorWithoutMessage);

      const response = await request(app.getHttpServer())
        .delete(`/DELETE/files/${TEST_FILE_ID}`)
        .expect(500);

      expect(response.body.message).toBe('Internal server error');
    });

    it('should correctly handle special characters in route parameters', async () => {
      // Test URL-encoded fileId
      const encodedFileId = encodeURIComponent('file-id-with-special@chars');
      mockDeleteService.softDeleteFile.mockResolvedValue(true);

      const response = await request(app.getHttpServer())
        .delete(`/DELETE/files/${encodedFileId}`)
        .expect(200);

      // Verify decoded fileId is passed to service
      expect(mockDeleteService.softDeleteFile).toHaveBeenCalledWith('file-id-with-special@chars');
    });
  });

  describe('API response time and performance', () => {
    it('should respond within reasonable time', async () => {
      // Prepare test data
      mockDeleteService.softDeleteFile.mockResolvedValue(true);

      const startTime = Date.now();
      
      // Execute test
      await request(app.getHttpServer())
        .delete(`/DELETE/files/${TEST_FILE_ID}`)
        .expect(200);

      const endTime = Date.now();
      const responseTime = endTime - startTime;

      // Verify response time (should be within 1 second)
      expect(responseTime).toBeLessThan(1000);
    });

    it('should handle sequential requests', async () => {
      // Prepare test data
      mockDeleteService.softDeleteFile.mockResolvedValue(true);

      // Create sequential requests to avoid connection issues
      const responses = [];
      for (let i = 0; i < 3; i++) {
        const response = await request(app.getHttpServer())
          .delete(`/DELETE/files/test-file-${i}`)
          .expect(200);
        responses.push(response);
      }

      // Verify all requests succeeded
      responses.forEach(response => {
        expect(response.body.success).toBe(true);
      });

      // Verify service was called the correct number of times
      expect(mockDeleteService.softDeleteFile).toHaveBeenCalledTimes(3);
    });
  });
});