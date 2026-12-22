# BidTender Database Architecture & Backend API Documentation

## 1. Overview
BidTender (BidPilot) is an AI-powered Tender and Bid Management SaaS platform designed with a scalable multi-tenant MERN architecture. This document outlines the database schema, entity relationships, security model, and API endpoint inventory.

---

## 2. Database Architecture (MongoDB / Mongoose)

The database design uses MongoDB with Mongoose ODM, structured to support strict tenant isolation and high scalability.

### Collections Implemented
1. **Users**: Stores system user profiles, authentication credentials, roles, and status.
2. **Organizations**: Tenant organization entities containing subscription plans and configuration settings.
3. **OrganizationMembers**: Mapping table linking Users to Organizations with specific tenant roles (`owner`, `admin`, `manager`, `member`, `viewer`).
4. **RolePermissions**: Custom RBAC roles and permissions per organization.
5. **CompanyProfiles**: Comprehensive business details, registration IDs, and certifications.
6. **Qualifications**: Certifications, licenses, and accreditations belonging to company profiles.
7. **Documents**: Repository of compliance, financial, legal, and proposal documents.
8. **Tenders**: Public/private tenders with estimated values, deadlines, status, and text search indexes.
9. **TenderDocuments**: RFP attachments and amendments associated with tenders.
10. **EligibilityAssessments**: Go/No-Go evaluation scores and criteria analysis for tenders.
11. **BidApplications**: Bid management tracking pipelines from draft to submission/win/loss.
12. **BidTeams**: Specific user assignments and section responsibilities for individual bid applications.
13. **Tasks**: Collaborative task tracking with priorities, due dates, and statuses.
14. **Approvals**: Multi-stage executive approval workflows for bid applications.
15. **FinancialRecords**: Cost estimates, budgets, expenses, and revenue records.
16. **Notifications**: System alerts, tender matches, and task notifications for users.
17. **AuditLogs**: Comprehensive audit trail capturing user actions, timestamps, and IP addresses.

### Entity Relationship Diagram (ER)
```mermaid
erDiagram
    Organization ||--o{ OrganizationMember : contains
    User ||--o{ OrganizationMember : belongs_to
    Organization ||--o{ CompanyProfile : has
    Organization ||--o{ Tender : owns
    Tender ||--o{ TenderDocument : contains
    Tender ||--o{ EligibilityAssessment : evaluated_in
    Tender ||--o{ BidApplication : generates
    BidApplication ||--o{ BidTeam : assigned_to
    BidApplication ||--o{ Task : includes
    BidApplication ||--o{ Approval : requires
    BidApplication ||--o{ FinancialRecord : tracks
    Organization ||--o{ Document : stores
    Organization ||--o{ AuditLog : records
```

---

## 3. Multi-Tenant Architecture & Security
- **Data Isolation**: Every organization-owned record references an `organization` ObjectId. Backend middleware (`protect` and `requireOrganization`) ensures that tenant IDs are resolved and validated on every authenticated request.
- **Authentication**: JWT-based stateless authentication with secure password hashing via `bcryptjs`.
- **Role-Based Access Control (RBAC)**: Middleware verifies user roles within the active organization before permitting administrative or write operations.
- **Rate Limiting & Helmet**: Applied at the Express application level to prevent DDoS and common web vulnerabilities.

---

## 4. API Endpoint Inventory

### Authentication (`/api/v1/auth`)
- `POST /register` - Register user & default organization
- `POST /login` - Authenticate user
- `GET /me` - Get current user profile
- `POST /logout` - Logout user

### Organization (`/api/v1/organizations`)
- `GET /current` - Get active organization details
- `PUT /current` - Update organization settings
- `GET /members` - List organization members
- `POST /members/invite` - Invite new member

### Company Profile (`/api/v1/company`)
- `GET /profile` - Get company profile
- `PUT /profile` - Update company profile
- `GET /qualifications` - List qualifications
- `POST /qualifications` - Create qualification
- `GET /documents` - List company documents
- `POST /documents` - Upload company document

### Tenders (`/api/v1/tenders`)
- `POST /` - Create tender
- `GET /` - List & search tenders (with pagination, filtering, search)
- `GET /:id` - Get tender details
- `PUT /:id` - Update tender
- `DELETE /:id` - Archive/Soft delete tender

### Bids (`/api/v1/bids`)
- `POST /` - Create bid application
- `GET /` - List bid applications
- `GET /:id` - Get bid details
- `PUT /:id` - Update bid application

### Tasks & Approvals (`/api/v1`)
- `POST /tasks` - Create task
- `GET /tasks` - List tasks
- `PUT /tasks/:id` - Update task status
- `POST /approvals` - Submit approval request
- `PUT /approvals/:id` - Approve/reject request

### Analytics (`/api/v1/analytics`)
- `GET /summary` - Get organization dashboard summary stats

---

## 5. Setup & Testing Instructions

### Environment Variables
Configure `backend/.env` based on `backend/.env.example`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/bidtender_dev
JWT_SECRET=your_jwt_secret
```

### Running the Server
```bash
cd backend
npm install
npm run dev
```

### Running Tests
```bash
cd backend
npm test
```
