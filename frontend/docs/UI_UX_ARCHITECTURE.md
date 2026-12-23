# BidTender UI/UX Architecture & Screen Specifications

## 1. Overview
This document outlines the comprehensive UI/UX architecture, screen specifications, and information architecture for the **BidTender** frontend application. It aligns directly with the MERN multi-tenant backend architecture established in Prompt 2.

---

## 2. Information Architecture & Navigation Structure

### 2.1 Global Layout Hierarchy
- **Authentication Layout**: Clean, distraction-free centered card layout on a subtle enterprise background (`#F8FAFC`).
- **Onboarding Layout**: Stepped wizard layout with progress indicators and persistent organization switchers.
- **App Dashboard Layout**: Persistent responsive shell featuring:
  - **Sidebar Navigation**: Collapsible, vertical navigation with grouped menu sections, tenant indicator, active organization switcher dropdown, and user profile drawer trigger.
  - **Top Header**: Global search bar, organization switcher, notification bell dropdown with real-time badges, quick action ("Create Bid" / "Import Tender"), and user avatar menu.
  - **Breadcrumb Navigation**: Contextual hierarchy showing current module and sub-page.

### 2.2 Navigation Menu Tree
1. **Dashboard** (`/app/dashboard`)
2. **Tenders**
   - Tender Discovery & Listing (`/app/tenders`)
   - Tender Details & RFP Review (`/app/tenders/:id`)
   - AI Eligibility Assessment (`/app/tenders/:id/eligibility`)
3. **Bids & Proposals**
   - Bid Applications Pipeline (`/app/bids`)
   - Bid Workspace & Section Writing (`/app/bids/:id`)
   - Bid Teams & Assignments (`/app/bids/:id/team`)
4. **Operations & Execution**
   - Tasks & Kanban/Calendar (`/app/tasks`)
   - Executive Approvals (`/app/approvals`)
   - Financials & Cost Estimating (`/app/bids/:id/financials`)
5. **Company & Compliance**
   - Company Profile & Legal Details (`/app/company/profile`)
   - Qualifications & Certifications (`/app/company/qualifications`)
   - Document Repository (`/app/company/documents`)
6. **Analytics & Reports** (`/app/analytics`)
7. **Organization & Settings**
   - Organization Settings & Members (`/app/settings/organization`)
   - User Account Settings (`/app/settings/account`)
8. **Platform Super Admin** (`/admin/*`) *[Restricted to Super Admin role]*
   - Tenant Organizations Management (`/admin/organizations`)
   - System Audit Logs (`/admin/audit-logs`)
   - Global System Health (`/admin/health`)

---

## 3. UI/UX Screen Specifications

### 3.1 Authentication Screens
- **Login Screen (`/auth/login`)**:
  - **Purpose**: Authenticate existing users into their organization context.
  - **Layout**: Split screen (Left: Enterprise value proposition illustration & trust badges; Right: Login form card).
  - **Components**: Email input, password input, "Remember Me" checkbox, "Forgot Password" link, primary "Sign In" button, SSO login option.
  - **Validation**: Client-side email format and non-empty password validation via React Hook Form & Zod.
  - **States**: Loading spinner on button during API request; inline error banner on invalid credentials; disabled inputs during submission.
- **Registration Screen (`/auth/register`)**:
  - **Purpose**: Register a new user and create their initial organization tenant.
  - **Components**: Full name, work email, organization name, password, confirm password, terms agreement checkbox.
  - **Validation**: Password strength requirements (min 8 chars, uppercase, number, symbol), matching passwords.

### 3.2 Organization Onboarding (`/auth/onboarding`)
- **Purpose**: Configure initial organization details, industry, and invite early team members.
- **Layout**: Multi-step wizard (Step 1: Organization Profile; Step 2: Industry & Tax Details; Step 3: Invite Team Members).
- **Actions**: "Next Step", "Skip for Now", "Complete Onboarding".
- **Empty/Error States**: Graceful error handling if organization name collision occurs or network fails.

### 3.3 Main Dashboard (`/app/dashboard`)
- **Purpose**: Executive overview of active bids, upcoming deadlines, win/loss metrics, and quick action shortcuts.
- **Layout**: 3-column top KPI summary cards, followed by 2-column layout (Left: Active Bids Pipeline table & Urgent Tasks; Right: AI Tender Recommendations & Activity Feed).
- **Key Components**: Recharts summary charts (Win rate pie chart, Bid volume bar chart), stat cards with percentage delta badges.
- **Loading & Empty**: Skeleton loaders for KPI cards and tables; empty state with "Create Your First Bid" call-to-action button.

### 3.4 Company Profile & Document Repository (`/app/company/*`)
- **Purpose**: Manage corporate legal details, ISO/industry certifications, and document storage.
- **Layout**: Tabbed interface (Profile, Qualifications, Document Repository).
- **Key Components**: Drag-and-drop file upload dropzone with progress bar, document preview modal, metadata tagging dropdowns (Legal, Financial, Compliance).
- **Validation**: Required fields for company registration number and tax ID.

### 3.5 Tender Management & AI Eligibility (`/app/tenders/*`)
- **Purpose**: Discover, search, filter, and evaluate public/private tenders.
- **Layout**: Advanced filter sidebar on left (Category, Closing Date, Estimated Value, Status) + main data table/grid view on right.
- **Tender Details (`/app/tenders/:id`)**: Tabbed view (Overview, RFP Documents, AI Eligibility Assessment, Bid Conversion Action).
- **AI Eligibility Assessment (`/app/tenders/:id/eligibility`)**: Go/No-Go score gauge, criteria match checklist (Financial capacity, Past experience, Certifications), and AI recommendation reasoning panel.

### 3.6 Bid Application Workspace (`/app/bids/:id`)
- **Purpose**: Centralized command center for compiling winning proposals.
- **Layout**: Kanban / Section-based workspace with collapsible sidebar for team assignments, budget tracking, task checklist, and document attachments.
- **User Actions**: Assign section owner, upload draft content, trigger AI proposal assistant, submit for executive approval.

### 3.7 Tasks, Approvals, and Financials
- **Tasks (`/app/tasks`)**: Dual view (Kanban board vs. Calendar timeline) with priority badges and assignee avatars.
- **Approvals (`/app/approvals`)**: Table of pending approvals with side-by-side review drawer and "Approve" / "Reject with Comments" action buttons.
- **Financials (`/app/bids/:id/financials`)**: Cost breakdown table (Labor, Materials, Subcontractors, Overhead, Profit Margin) with real-time total bid price calculation.

### 3.8 Analytics, Notifications & Settings
- **Analytics (`/app/analytics`)**: Comprehensive reporting dashboard featuring Recharts historical win/loss analytics, bid velocity metrics, and exportable PDF/CSV reports.
- **Notifications (`/app/notifications`)**: Dropdown and dedicated page listing real-time alerts with read/unread filters and "Mark all as read" action.
- **Organization Settings (`/app/settings/organization`)**: Manage tenant name, billing subscription tier, member roles, and security policies.
- **Super Admin Dashboard (`/admin/*`)**: System-wide tenant overview, cross-tenant auditing, and global health monitoring.
