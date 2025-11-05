// src/Modules/Delete/__tests__/test-data.ts

export const TEST_FILE_ID = 'test-file-id-12345';
export const TEST_SIGNATURE_FILE_ID = 'test-signature-file-id-67890';
export const TEST_NONEXISTENT_FILE_ID = 'nonexistent-file-id';
export const TEST_S3_KEY = 'files/test-file-123.txt';
export const TEST_S3_BUCKET = 'test-bucket';
export const TEST_METADATA_KEY = 'platform';

// Mock file record data
export const mockFileRecord = {
  id: TEST_FILE_ID,
  name: 'test-file.txt',
  size: 1024,
  type: 'txt',
  created_at: new Date('2024-01-01T00:00:00Z'),
  updated_at: new Date('2024-01-01T00:00:00Z'),
  deleted_at: null,
};

// Mock signature file record data
export const mockSignatureFileRecord = {
  id: TEST_SIGNATURE_FILE_ID,
  name: 'test-signature.json',
  type: 'json',
  created_at: new Date('2024-01-01T00:00:00Z'),
  updated_at: new Date('2024-01-01T00:00:00Z'),
  deleted_at: null,
};

// Mock S3 record data
export const mockS3Record = {
  file_id: TEST_FILE_ID,
  key: TEST_S3_KEY,
  object_key: TEST_S3_KEY, // Alternative field name
  bucket: TEST_S3_BUCKET,
  etag: 'test-etag-123',
  size: 1024,
  created_at: new Date('2024-01-01T00:00:00Z'),
};

// Mock metadata record
export const mockMetadataRecord = {
  file_id: TEST_FILE_ID,
  key: TEST_METADATA_KEY,
  value: 'Illumina',
  created_at: new Date('2024-01-01T00:00:00Z'),
};

// Mock Knex query builder
export const mockKnexQueryBuilder = () => ({
  where: jest.fn().mockReturnThis(),
  whereNull: jest.fn().mockReturnThis(),
  first: jest.fn(),
  update: jest.fn(),
  del: jest.fn(),
});

// Mock Knex functions
export const mockKnexFn = {
  now: jest.fn(() => new Date()),
};

// Complete Mock Knex instance
export const createMockKnex = () => {
  const knexMock: any = jest.fn(() => mockKnexQueryBuilder());
  knexMock.fn = mockKnexFn;
  return knexMock;
};

// S3 delete success response
export const mockS3DeleteSuccess = {
  $metadata: {
    httpStatusCode: 204,
    requestId: 'test-request-id',
  },
};

// Domain Error test cases
export const domainErrorCases = {
  notFound: {
    message: 'File not found',
    errorKey: 404,
  },
  internal: {
    message: 'Internal server error',
    errorKey: 500,
  },
  badRequest: {
    message: 'Bad request',
    errorKey: 400,
  },
};
