# BidTender Frontend Technical Architecture

## 1. Frontend Stack & Technology Rationale

BidTender's frontend architecture is built with a modern, high-performance TypeScript and React stack designed for enterprise SaaS reliability, responsive execution, and seamless multi-tenant Express backend integration.

### Core Stack Components
1. **React 18 + Vite**:
   - **Rationale**: Vite provides lightning-fast HMR and optimized production builds via Rollup. React 18 concurrent features enable responsive UI rendering during complex AI data processing and large document previews.
2. **React Router v6**:
   - **Rationale**: Declarative routing supporting nested layouts, protected routes, tenant-scoped paths, and lazy-loaded module chunks.
3. **Tailwind CSS v3**:
   - **Rationale**: Utility-first CSS framework enabling rapid, consistent design system implementation, responsive layouts, and strict design token adherence without stylesheet bloat.
4. **TanStack Query (React Query v5)**:
   - **Rationale**: Robust server-state management handling caching, background refetching, optimistic updates, pagination, and retry logic for all REST API calls.
5. **Axios**:
   - **Rationale**: HTTP client configured with global interceptors for automatic JWT attachment, tenant header injection (`x-organization-id`), 401 token expiry handling, and error formatting.
6. **React Hook Form & Zod**:
   - **Rationale**: Performant form state management combined with schema validation ensuring robust client-side input safety matching backend Mongoose validations.
7. **Recharts**:
   - **Rationale**: React-native charting library built on D3 primitives, delivering responsive win/loss analytics, financial cost charts, and bid velocity graphs.
8. **Document / PDF Viewer Integration**:
   - **Rationale**: Embedded HTML5 canvas PDF previewers for reviewing complex tender RFP documents and compliance certificates directly within the workspace.

---

## 2. Integration with Express Backend APIs

### API Client & Interceptors (`src/services/api.ts`)
- **Base URL**: Configured via `VITE_API_BASE_URL` (defaulting to `/api/v1`).
- **Request Interceptor**:
  - Reads JWT token from secure local storage / memory and attaches `Authorization: Bearer <token>`.
  - Reads active organization ID from React state / localStorage and attaches `x-organization-id: <orgId>` header.
- **Response Interceptor**:
  - Catches 401 Unauthorized responses to clear auth state and redirect to `/auth/login`.
  - Standardizes error responses into user-friendly toast notifications.

### Route Protection & Authorization
- **ProtectedRoute Component**: Verifies authentication state; redirects unauthenticated users to login.
- **TenantGuard Component**: Ensures active organization context exists before rendering tenant-scoped modules.
- **RoleGuard Component**: Checks user role (`owner`, `admin`, `manager`, `member`, `viewer`) against required permissions before rendering sensitive actions (e.g., financial editing, member invitations).
