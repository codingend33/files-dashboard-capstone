# File Display Dashboard

## Overview
This project is a web-based dashboard designed to display and manage files from a newly migrated database.  
The dashboard provides **search**, **filter**, **sort**, and **download** functionalities to help users quickly locate and retrieve required files.  
It is built based on the new database after migrating data from the old one provided by the client.

## Features
- **Search**: Quickly find files by name or keywords.
- **Filter**: Narrow down results based on categories or metadata.
- **Sort**: Organize file lists by date, size, or other attributes.
- **Download**: Retrieve files directly from the dashboard.
- **S3 Integration**: Files stored and accessed via Amazon S3.
- **Frontend Testing**:  
  - Component tests with **Jest**  
  - End-to-end tests with **Cypress**
- **Backend Testing**:  
  - Unit tests with **Jest**
  - Integration tests with **Jest+Supertest**
  - System tests with **Jest+Supertest**

> **Note:** The dashboard’s login feature is not implemented, as per the client’s request. 

---
The steps for data migration are outlined in the data_mig_knex.pdf file. Please make sure to use the new data model to run the following without error.


## Installation & Running

### 1. Install Node.js via NVM
This project requires **Node.js version 22.11.0**.

1. Install **nvm (Node Version Manager)** by following the instructions:  
   https://github.com/nvm-sh/nvm?tab=readme-ov-file#installing-and-updating  
   You only need to run one of the first two installation commands provided there in your terminal.

2. After installing nvm, close and reopen your terminal.

3. Install Node.js 22.11.0:
   ```bash
   nvm install 22.11.0

4. Set it as the default version:
   ```bash
   nvm use 22.11.0
   nvm alias default 22.11.0

### 2. Environment Variables:

This project uses a .env file to configure environment variables (e.g., S3 credentials, database credentials). Since the file contains sensitive information,  only .env.example included in the repository.
 
The .env.docker file (for Docker configuration) will be provided in the project package (zip file).


### 3. Run locally

Navigate to both the frontend and backend folders and run:

    npm run start:dev


### 4. Run with Docker

    docker compose up -d

For more details, see the “Installation Manual” in the Final report.

If successful, the browser should open automatically to:  
http://localhost:3333/dashboard

Access API Swagger:  
http://localhost:3001/api-docs


### 5.Automated Testing Instructions

This project includes Unit, Integration, and backend system tests, end-to-end tests (Cypress + Supertest). 

Please follow the steps below to install dependencies and run the tests. Open a terminal in the project root directory and run:
   ```bash
   npm install
   ```

1.Running Unit, integration, and backend system tests
   ```bash
   npm run test
   ```
Test results will be displayed in the terminal.

Note: All frontend and backend tests pass successfully in our local environment.  

**All-pass-frontend**:  
<img src="docs/All-pass-frontend.png" width="700" />

**All-pass-backend**:  
<img src="docs/All-pass-backend.png" width="700" />


But these tests depend on an active database connection. If there is no database configured, running them will cause errors:  
***src/Modules/Create/test  
***src/Modules/Update/test  
***src/Modules/patients/__tests__/patients.controller.integration.spec.ts  

Use the below command to run only the tests that can be executed without a database:  
npx jest --testPathPattern '^(?!.*(src/Modules/(Create/test|Update/test)|src/Modules/patients/__tests__/patients\.controller\.integration\.spec\.ts)).*$'

**All-pass-backend-without-database**:  
<img src="docs/All-pass-backend-without-database.png" width="700" />

2.Running Frontend End-to-End Tests (Cypress)

   ```bash
   cd frontend
   npm run cypress: open
   ```

In the Cypress window, select and run the desired test cases.


3.View Coverage Report

   ```bash
   npm run test -- --coverage  
   ```

If your server needs to be started manually, start it before running the tests.

### Frontend — Test Coverage (Local)：  
For the frontend, the coverage of component tests using Jest is shown in the figure below. The following animations and common folders were provided by the customer (these folders are considered to have been tested). Files marked in red under Display folder have passed E2E Cypress testing, so the conclusions here are incomplete. 

**Frontend-Test-Coverage-Local**:

<img src="docs/Frontend-Test-Coverage-Local.png" width="700" />


**The following section shows the Cypress test results**:  
<img src="docs/cypress1.png" width="700" />  
<img src="docs/cypress2.png" width="700" />  
<img src="docs/cypress3.png" width="700" />  
<img src="docs/cypress4.png" width="700" />  
<img src="docs/cypress5.png" width="700" />  

### Backend Core Modules — Test Coverage (Local)：  
We exclude non-core and non-executable files (types/interfaces, test data, response-only DTOs, and external adapters) from coverage. Only core modules are reported.
See rules in backend/package.json.

**Backend-Test-Coverage-Local**:

<img src="docs/Backend-Test-Coverage-Local.png" width="700" />











