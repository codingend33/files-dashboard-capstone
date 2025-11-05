// src/Modules/Delete/__tests__/delete.client.unit.spec.ts

import { Test, TestingModule } from '@nestjs/testing';
import { DeleteClient } from '../Delete.client';
import { DomainError, DomainErrorKey } from 'src/Errors/Domain.error';
import { KNEX_CONNECTION } from 'src/Modules/Knex/constants';

describe('DeleteClient - Unit Tests', () => {
  let deleteClient: DeleteClient;
  let mockKnex: any;

  beforeEach(async () => {
    // Create complete Mock Knex instance
    mockKnex = jest.fn();
    
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeleteClient,
        {
          provide: KNEX_CONNECTION,
          useValue: mockKnex,
        },
      ],
    }).compile();

    deleteClient = module.get<DeleteClient>(DeleteClient);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Success test cases', () => {
    it('softDeleteFile - should successfully soft delete file', async () => {
      // Mock fn.now for timestamps
      mockKnex.fn = {
        now: jest.fn(() => new Date())
      };

      // Mock query builder
      const createMockQuery = (firstResult: any, updateResult: number = 1) => ({
        where: jest.fn().mockReturnThis(),
        whereNull: jest.fn().mockReturnThis(),
        first: jest.fn().mockResolvedValue(firstResult),
        update: jest.fn().mockResolvedValue(updateResult),
      });

      // Set Mock return values
      mockKnex
        .mockReturnValueOnce(createMockQuery({ id: 'test-file' })) // First query zcc_file
        .mockReturnValueOnce(createMockQuery(null)) // Second query zcc_signature_file
        .mockReturnValueOnce(createMockQuery(null, 1)); // Third update zcc_file

      const result = await deleteClient.softDeleteFile('test-file');
      expect(result).toBe(true);
    });

    it('deleteS3FileRecord - should successfully delete S3 record', async () => {
      const createMockQuery = (firstResult: any, delResult: number = 1) => ({
        where: jest.fn().mockReturnThis(),
        first: jest.fn().mockResolvedValue(firstResult),
        del: jest.fn().mockResolvedValue(delResult),
      });

      mockKnex
        .mockReturnValueOnce(createMockQuery({ file_id: 'test-file' })) // Check existence
        .mockReturnValueOnce(createMockQuery(null, 1)); // Execute deletion

      const result = await deleteClient.deleteS3FileRecord('test-file');
      expect(result).toBe(true);
    });

    it('deleteMetadata - should successfully delete metadata', async () => {
      const createMockQuery = (firstResult: any, delResult: number = 1) => ({
        where: jest.fn().mockReturnThis(),
        first: jest.fn().mockResolvedValue(firstResult),
        del: jest.fn().mockResolvedValue(delResult),
      });

      mockKnex
        .mockReturnValueOnce(createMockQuery({ file_id: 'test-file', key: 'platform' }))
        .mockReturnValueOnce(createMockQuery(null, 1));

      const result = await deleteClient.deleteMetadata('test-file', 'platform');
      expect(result).toBe(true);
    });

    it('getS3FileRecord - should return S3 record', async () => {
      const mockQuery = {
        where: jest.fn().mockReturnThis(),
        first: jest.fn().mockResolvedValue({ key: 'test-key.txt' }),
      };

      mockKnex.mockReturnValueOnce(mockQuery);

      const result = await deleteClient.getS3FileRecord('test-file');
      expect(result).toEqual({ key: 'test-key.txt' });
    });

    it('getS3FileRecord - should handle object_key field', async () => {
      const mockQuery = {
        where: jest.fn().mockReturnThis(),
        first: jest.fn().mockResolvedValue({ key: null, object_key: 'test-object-key.txt' }),
      };

      mockKnex.mockReturnValueOnce(mockQuery);

      const result = await deleteClient.getS3FileRecord('test-file');
      expect(result).toEqual({ key: 'test-object-key.txt' });
    });

    it('getS3FileRecord - should return null when record does not exist', async () => {
      const mockQuery = {
        where: jest.fn().mockReturnThis(),
        first: jest.fn().mockResolvedValue(null),
      };

      mockKnex.mockReturnValueOnce(mockQuery);

      const result = await deleteClient.getS3FileRecord('nonexistent-file');
      expect(result).toBeNull();
    });
  });

  // Note: Basic error handling is processed through try-catch blocks in actual implementation,
  // which is difficult to accurately mock in unit tests, these tests are moved to integration tests

  describe('Business logic error tests', () => {
    it('softDeleteFile - should throw NOT_FOUND when no records exist in both tables', async () => {
      const mockQuery = {
        where: jest.fn().mockReturnThis(),
        whereNull: jest.fn().mockReturnThis(),
        first: jest.fn().mockResolvedValue(null),
      };

      mockKnex
        .mockReturnValueOnce(mockQuery) // Query zcc_file
        .mockReturnValueOnce(mockQuery); // Query zcc_signature_file

      await expect(deleteClient.softDeleteFile('nonexistent-file'))
        .rejects
        .toMatchObject({
          message: expect.stringContaining('not found'),
          errorKey: DomainErrorKey.NOT_FOUND
        });
    });

    it('deleteS3FileRecord - should throw NOT_FOUND when record does not exist', async () => {
      const mockQuery = {
        where: jest.fn().mockReturnThis(),
        first: jest.fn().mockResolvedValue(null),
      };

      mockKnex.mockReturnValueOnce(mockQuery);

      await expect(deleteClient.deleteS3FileRecord('nonexistent-file'))
        .rejects
        .toMatchObject({
          message: expect.stringContaining('not found'),
          errorKey: DomainErrorKey.NOT_FOUND
        });
    });

    it('deleteMetadata - should throw NOT_FOUND when record does not exist', async () => {
      const mockQuery = {
        where: jest.fn().mockReturnThis(),
        first: jest.fn().mockResolvedValue(null),
      };

      mockKnex.mockReturnValueOnce(mockQuery);

      await expect(deleteClient.deleteMetadata('test-file', 'nonexistent-key'))
        .rejects
        .toMatchObject({
          message: expect.stringContaining('not found'),
          errorKey: DomainErrorKey.NOT_FOUND
        });
    });
  });
});