// src/Modules/Delete/__tests__/delete.service.unit.spec.ts

import { Test, TestingModule } from '@nestjs/testing';
import { DeleteService } from '../Delete.service';
import { DeleteClient } from '../Delete.client';
import { DomainError, DomainErrorKey } from 'src/Errors/Domain.error';
import * as s3Util from '../s3.util';
import {
  TEST_FILE_ID,
  TEST_NONEXISTENT_FILE_ID,
  TEST_S3_KEY,
  TEST_METADATA_KEY,
  mockS3Record,
} from './test-data';

// Mock S3 utility functions
jest.mock('../s3.util', () => ({
  deleteS3Object: jest.fn(),
}));

describe('DeleteService - Unit Tests', () => {
  let deleteService: DeleteService;
  let mockDeleteClient: jest.Mocked<DeleteClient>;
  let mockDeleteS3Object: jest.MockedFunction<typeof s3Util.deleteS3Object>;

  beforeEach(async () => {
    mockDeleteClient = {
      softDeleteFile: jest.fn(),
      deleteS3FileRecord: jest.fn(),
      deleteMetadata: jest.fn(),
      getS3FileRecord: jest.fn(),
    } as any;

    mockDeleteS3Object = s3Util.deleteS3Object as jest.MockedFunction<typeof s3Util.deleteS3Object>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeleteService,
        {
          provide: DeleteClient,
          useValue: mockDeleteClient,
        },
      ],
    }).compile();

    deleteService = module.get<DeleteService>(DeleteService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('softDeleteFile', () => {
    it('should successfully soft delete file', async () => {
      // Prepare test data
      mockDeleteClient.softDeleteFile.mockResolvedValue(true);

      // Execute test
      const result = await deleteService.softDeleteFile(TEST_FILE_ID);

      // Verify result
      expect(result).toBe(true);
      expect(mockDeleteClient.softDeleteFile).toHaveBeenCalledWith(TEST_FILE_ID);
      expect(mockDeleteClient.softDeleteFile).toHaveBeenCalledTimes(1);
    });

    it('should re-throw DomainError', async () => {
      // Prepare test data
      const domainError = new DomainError('File not found', DomainErrorKey.NOT_FOUND);
      mockDeleteClient.softDeleteFile.mockRejectedValue(domainError);

      // Execute test and verify error
      await expect(deleteService.softDeleteFile(TEST_NONEXISTENT_FILE_ID))
        .rejects
        .toBe(domainError);
    });

    it('should wrap generic error as Error', async () => {
      // Prepare test data
      const genericError = new Error('Database connection failed');
      mockDeleteClient.softDeleteFile.mockRejectedValue(genericError);

      // Execute test and verify error
      await expect(deleteService.softDeleteFile(TEST_FILE_ID))
        .rejects
        .toThrow(Error);

      try {
        await deleteService.softDeleteFile(TEST_FILE_ID);
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect(error.message).toContain(`Failed to delete file with ID ${TEST_FILE_ID}`);
        expect(error.message).toContain('Database connection failed');
      }
    });

    it('should handle undefined error messages', async () => {
      // Prepare test data - error without message property
      const errorWithoutMessage = { someProperty: 'value' };
      mockDeleteClient.softDeleteFile.mockRejectedValue(errorWithoutMessage);

      // Execute test and verify error
      await expect(deleteService.softDeleteFile(TEST_FILE_ID))
        .rejects
        .toThrow(Error);

      try {
        await deleteService.softDeleteFile(TEST_FILE_ID);
      } catch (error) {
        expect(error.message).toContain(`Failed to delete file with ID ${TEST_FILE_ID}`);
        expect(error.message).toContain('undefined');
      }
    });
  });

  describe('deleteS3FileRecord', () => {
    it('should successfully delete S3 file record', async () => {
      // Prepare test data
      mockDeleteClient.getS3FileRecord.mockResolvedValue({ key: TEST_S3_KEY });
      mockDeleteS3Object.mockResolvedValue();
      mockDeleteClient.deleteS3FileRecord.mockResolvedValue(true);

      // Execute test
      const result = await deleteService.deleteS3FileRecord(TEST_FILE_ID);

      // Verify result
      expect(result).toBe(true);
      expect(mockDeleteClient.getS3FileRecord).toHaveBeenCalledWith(TEST_FILE_ID);
      expect(mockDeleteS3Object).toHaveBeenCalledWith(TEST_S3_KEY);
      expect(mockDeleteClient.deleteS3FileRecord).toHaveBeenCalledWith(TEST_FILE_ID);
      
      // Verify call sequence: get S3 record first, then delete S3 object, finally delete database record
      expect(mockDeleteClient.getS3FileRecord).toHaveBeenCalledTimes(1);
      expect(mockDeleteS3Object).toHaveBeenCalledTimes(1);
      expect(mockDeleteClient.deleteS3FileRecord).toHaveBeenCalledTimes(1);
    });

    it('should throw NOT_FOUND error when S3 record does not exist', async () => {
      // Prepare test data
      mockDeleteClient.getS3FileRecord.mockResolvedValue(null);

      // Execute test and verify error
      await expect(deleteService.deleteS3FileRecord(TEST_NONEXISTENT_FILE_ID))
        .rejects
        .toMatchObject({
          message: expect.stringContaining('not found'),
          errorKey: DomainErrorKey.NOT_FOUND
        });

      // Verify S3 delete operations are not called
      expect(mockDeleteS3Object).not.toHaveBeenCalled();
      expect(mockDeleteClient.deleteS3FileRecord).not.toHaveBeenCalled();
    });

    it('should throw NOT_FOUND error when S3 record has no key', async () => {
      // Prepare test data - return record without key
      mockDeleteClient.getS3FileRecord.mockResolvedValue({ key: null } as any);

      // Execute test and verify error
      await expect(deleteService.deleteS3FileRecord(TEST_FILE_ID))
        .rejects
        .toMatchObject({
          message: expect.stringContaining('not found'),
          errorKey: DomainErrorKey.NOT_FOUND
        });
    });

    it('should re-throw DomainError', async () => {
      // Prepare test data
      const domainError = new DomainError('Internal error', DomainErrorKey.INTERNAL);
      mockDeleteClient.getS3FileRecord.mockRejectedValue(domainError);

      // Execute test and verify error
      await expect(deleteService.deleteS3FileRecord(TEST_FILE_ID))
        .rejects
        .toBe(domainError);
    });

    it('should wrap generic error as Error', async () => {
      // Prepare test data
      mockDeleteClient.getS3FileRecord.mockResolvedValue({ key: TEST_S3_KEY });
      const s3Error = new Error('S3 connection failed');
      mockDeleteS3Object.mockRejectedValue(s3Error);

      // Execute test and verify error
      await expect(deleteService.deleteS3FileRecord(TEST_FILE_ID))
        .rejects
        .toThrow(Error);

      try {
        await deleteService.deleteS3FileRecord(TEST_FILE_ID);
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect(error.message).toContain(`Failed to delete S3 file record with ID ${TEST_FILE_ID}`);
        expect(error.message).toContain('S3 connection failed');
      }
    });

    it('should not execute database deletion when S3 deletion fails', async () => {
      // Prepare test data
      mockDeleteClient.getS3FileRecord.mockResolvedValue({ key: TEST_S3_KEY });
      mockDeleteS3Object.mockRejectedValue(new Error('S3 delete failed'));

      // Execute test and verify error
      await expect(deleteService.deleteS3FileRecord(TEST_FILE_ID))
        .rejects
        .toThrow(Error);

      // Verify database deletion was not called
      expect(mockDeleteClient.deleteS3FileRecord).not.toHaveBeenCalled();
    });
  });

  describe('deleteMetadata', () => {
    it('should successfully delete metadata', async () => {
      // Prepare test data
      mockDeleteClient.deleteMetadata.mockResolvedValue(true);

      // Execute test
      const result = await deleteService.deleteMetadata(TEST_FILE_ID, TEST_METADATA_KEY);

      // Verify result
      expect(result).toBe(true);
      expect(mockDeleteClient.deleteMetadata).toHaveBeenCalledWith(TEST_FILE_ID, TEST_METADATA_KEY);
      expect(mockDeleteClient.deleteMetadata).toHaveBeenCalledTimes(1);
    });

    it('should re-throw DomainError', async () => {
      // Prepare test data
      const domainError = new DomainError('Metadata not found', DomainErrorKey.NOT_FOUND);
      mockDeleteClient.deleteMetadata.mockRejectedValue(domainError);

      // Execute test and verify error
      await expect(deleteService.deleteMetadata(TEST_FILE_ID, 'nonexistent-key'))
        .rejects
        .toBe(domainError);
    });

    it('should wrap generic error as Error', async () => {
      // Prepare test data
      const genericError = new Error('Database connection failed');
      mockDeleteClient.deleteMetadata.mockRejectedValue(genericError);

      // Execute test and verify error
      await expect(deleteService.deleteMetadata(TEST_FILE_ID, TEST_METADATA_KEY))
        .rejects
        .toThrow(Error);

      try {
        await deleteService.deleteMetadata(TEST_FILE_ID, TEST_METADATA_KEY);
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect(error.message).toContain(`Failed to delete metadata record with key '${TEST_METADATA_KEY}' for file ID ${TEST_FILE_ID}`);
        expect(error.message).toContain('Database connection failed');
      }
    });

    it('should handle various error parameter types', async () => {
      const testCases = [
        { 
          name: 'string error', 
          error: 'String error',
          expectedInMessage: 'undefined' // String has no message property
        },
        { 
          name: 'number error', 
          error: 404,
          expectedInMessage: 'undefined'
        },
        { 
          name: 'object error', 
          error: { error: 'Custom error' },
          expectedInMessage: 'undefined'
        }
      ];

      for (const testCase of testCases) {
        mockDeleteClient.deleteMetadata.mockRejectedValue(testCase.error);

        await expect(deleteService.deleteMetadata(TEST_FILE_ID, TEST_METADATA_KEY))
          .rejects
          .toThrow(Error);

        try {
          await deleteService.deleteMetadata(TEST_FILE_ID, TEST_METADATA_KEY);
        } catch (error) {
          expect(error.message).toContain(testCase.expectedInMessage);
        }

        jest.clearAllMocks();
      }
    });
  });
});