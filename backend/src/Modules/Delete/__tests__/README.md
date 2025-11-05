# Delete Module Test Documentation

## Overview

This directory contains the complete test suite for the Delete module, covering unit tests and integration tests for three main API endpoints.

## Test File Structure

```
__tests__/
├── test-data.ts                           # Test data and Mock utilities
├── delete.client.unit.spec.ts             # DeleteClient unit tests
├── delete.service.unit.spec.ts            # DeleteService unit tests  
├── delete.controller.integration.spec.ts  # DeleteController integration tests
└── README.md                              # This documentation
```

## Test Coverage

### 1. DeleteClient Unit Tests (`delete.client.unit.spec.ts`)

**Tested Methods:**
- `softDeleteFile()` - Soft delete files
- `deleteS3FileRecord()` - Delete S3 file records
- `deleteMetadata()` - Delete metadata records
- `getS3FileRecord()` - Get S3 file records

**Test Scenarios:**
- ✅ Successful operation flows
- ✅ File not found error handling (DomainError.NOT_FOUND)
- ✅ Business logic validation (multi-table queries, field compatibility, etc.)
- ✅ Boundary condition handling
- ⚠️  Database connection error tests (covered in integration tests)

### 2. DeleteService Unit Tests (`delete.service.unit.spec.ts`)

**Tested Methods:**
- `softDeleteFile()` - Soft delete file business logic
- `deleteS3FileRecord()` - S3 file deletion business logic
- `deleteMetadata()` - Metadata deletion business logic

**Test Scenarios:**
- ✅ Correct execution of business logic
- ✅ Error propagation and wrapping
- ✅ S3 deletion operation integration
- ✅ Exception handling completeness
- ✅ Call sequence validation

### 3. DeleteController Integration Tests (`delete.controller.integration.spec.ts`)

**Tested API Endpoints:**
- `DELETE /DELETE/files/:fileId` - Soft delete files
- `DELETE /DELETE/files/:fileId/s3` - Delete S3 file records
- `DELETE /DELETE/files/:fileId/metadata` - Delete metadata records

**Test Scenarios:**
- ✅ Complete HTTP request and response flow
- ✅ Parameter validation and error handling
- ✅ Standardized response format
- ✅ Correct HTTP status code returns
- ✅ Global filters and interceptors integration
- ✅ Sequential request handling
- ✅ Performance benchmarking

## Running Tests

### Run All Delete Module Tests
```bash
# Execute in backend directory
npm test -- --testPathPattern="Delete/__tests__"
```

### Run Specific Test Files
```bash
# Unit tests
npm test -- delete.client.unit.spec.ts
npm test -- delete.service.unit.spec.ts

# Integration tests  
npm test -- delete.controller.integration.spec.ts
```

### Run Tests with Coverage Report
```bash
npm run test:cov -- --testPathPattern="Delete/__tests__"
```

### Run Tests in Watch Mode
```bash
npm run test:watch -- --testPathPattern="Delete/__tests__"
```

## Test Data Description

### Mock Data (`test-data.ts`)
- `TEST_FILE_ID`: Test file ID
- `TEST_SIGNATURE_FILE_ID`: Test signature file ID  
- `TEST_NONEXISTENT_FILE_ID`: Non-existent file ID
- `mockFileRecord`: Mock file record
- `mockS3Record`: Mock S3 record
- `mockMetadataRecord`: Mock metadata record

### Mock Utilities
- `createMockKnex()`: Create complete Mock for Knex database connection
- `mockKnexQueryBuilder()`: Mock Knex query builder
- `domainErrorCases`: Various DomainError test cases

## Test Strategy

### Unit Test Strategy
1. **Isolation**: Each component is completely isolated with all dependencies mocked
2. **Completeness**: Cover all methods and branches
3. **Boundary Testing**: Test various boundary conditions and exceptions
4. **Error Handling**: Verify correct error propagation and wrapping

### Integration Test Strategy
1. **End-to-End**: Test complete flow from HTTP request to response
2. **Real Environment**: Use real NestJS application configuration
3. **Middleware Integration**: Verify correct operation of global filters, interceptors, and pipes
4. **Performance Testing**: Basic response time and concurrent processing capability tests

## Continuous Integration Recommendations

### Test Phases
1. **Quick Feedback**: Prioritize unit tests
2. **Complete Validation**: Run integration tests to verify API contracts
3. **Coverage Check**: Ensure code coverage meets requirements

### Quality Gates
- All tests must pass
- Code coverage >= 90%
- No ESLint errors
- Integration test response time < 1 second

## Debugging Tests

### View Detailed Output
```bash
npm test -- --verbose delete.client.unit.spec.ts
```

### Debug Mode
```bash
npm run test:debug -- delete.service.unit.spec.ts
```

### View Coverage Details
```bash
npm run test:cov -- --testPathPattern="Delete/__tests__" --coverageReporters=html
```
Then open `coverage/lcov-report/index.html` to view detailed reports.

## Common Issues

### Q: What to do when tests fail?
A: Check the following:
1. Ensure all dependencies are installed: `npm install`
2. Check if Jest configuration is correct
3. Verify test file paths are correct
4. Look at specific error messages for targeted fixes

### Q: Mocks not working as expected?
A: Ensure:
1. Clear mocks after each test: `jest.clearAllMocks()`
2. Mock method signatures match actual code
3. Use correct mock syntax: `jest.fn().mockResolvedValue()`

### Q: Integration tests timing out?
A: Check:
1. Network connection is normal
2. Test database is accessible
3. Increase Jest timeout: `jest.setTimeout(10000)`

## Test Execution Results

✅ **Current Status**: All tests passing
- **Test Suites**: 3 passed, 0 failed
- **Test Cases**: 42 passed, 0 failed
- **Execution Time**: ~2 seconds

### Test Statistics
```
Delete Module Test Overview:
├── delete.client.unit.spec.ts      ✅ 9 tests passed
├── delete.service.unit.spec.ts     ✅ 14 tests passed
└── delete.controller.integration.spec.ts ✅ 19 tests passed

Total: 42 test cases, 100% pass rate
```

## Maintenance and Updates

When Delete module code changes, tests need corresponding updates:

1. **New Features**: Add corresponding test cases
2. **Interface Changes**: Update related mocks and assertions
3. **Code Refactoring**: Ensure tests remain effective
4. **Bug Fixes**: Add regression tests to prevent issue recurrence

### Notes
- Database connection errors and other low-level error handling are covered in integration tests
- Unit tests focus on business logic and error handling validation
- Integration tests verify end-to-end API behavior and HTTP response formats