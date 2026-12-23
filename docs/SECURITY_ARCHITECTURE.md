# BidTender Security Architecture

## 1. Overview
BidTender enforces a strict defense-in-depth security model across both frontend and backend architectures. Because BidTender handles sensitive government tenders, corporate financials, and executive bids, security and tenant isolation are non-negotiable architectural pillars.

---

## 2. Multi-Tenant Data Isolation
- **Strict Tenant Partitioning**: Every database record belonging to an organization explicitly references an `organization` ObjectId.
- **Backend Enforcement**: Mongoose models and Express middleware (`protect` and tenant resolution middleware) filter all queries by `organization`. The frontend **never** dictates tenant isolation.
- **Header Propagation**: The frontend injects `x-organization-id` on every API request, which the backend independently validates against the authenticated user's membership table (`OrganizationMember`).

---

## 3. Authentication & Authorization (RBAC)
- **JWT Lifecycle**:
  - Stateless JSON Web Tokens issued upon successful `/api/v1/auth/login`.
  - Stored securely in memory or httpOnly cookies with short expiration times and refresh token rotation.
- **Role-Based Access Control (RBAC)**:
  - 5 hierarchical roles: `owner`, `admin`, `manager`, `member`, `viewer`.
  - Backend middleware enforces role permissions per endpoint.
  - Frontend conditionally renders UI actions and route guards based on active role permissions.

---

## 4. Input Validation, XSS, & CSRF Protection
- **Input Sanitization**:
  - Express backend validates incoming payloads using `express-validator` and Mongoose schema definitions.
  - Frontend forms enforce strict Zod schema validation before submission.
- **XSS Mitigation**: React automatically escapes rendered strings; DOMPurify is utilized for rendering sanitized rich-text tender descriptions.
- **Rate Limiting & Helmet**: Express uses `helmet` for secure HTTP headers and rate-limiting middleware to prevent brute-force attacks on authentication endpoints.

---

## 5. Audit Logging & Session Management
- **Audit Trails**: Critical actions (login, tender creation, bid submission, financial updates, member invites) are logged in the `AuditLog` collection with IP address, user ID, and timestamp.
- **Session Expiry**: Automatic logout upon JWT expiration or 401 Unauthorized response from backend API interceptors.
