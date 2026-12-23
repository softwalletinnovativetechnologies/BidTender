# BidTender (BidPilot) MERN SaaS Platform

BidTender is an enterprise-grade, AI-powered bidding and business management platform built using the MERN stack (MongoDB, Express.js, React.js, Node.js), REST APIs, Tailwind CSS, and a multi-tenant responsive UI/UX architecture.

---

## Project Structure

```text
BidTender/
├── backend/                  # Node.js & Express API Server
│   ├── src/
│   │   ├── config/           # Database and app configuration
│   │   ├── controllers/      # Route controllers
│   │   ├── middleware/       # Auth, tenant isolation, and error handlers
│   │   ├── models/           # Mongoose schemas & data models
│   │   ├── routes/           # REST API route endpoints (/api/v1/*)
│   │   ├── services/         # Business logic and AI service integrations
│   │   ├── utils/            # JWT token generators and audit loggers
│   │   └── server.js         # Express app entry point
│   ├── docs/                 # Backend & Database architecture docs
│   └── package.json          # Backend dependencies & scripts
├── frontend/                 # React SPA (Vite + Tailwind CSS)
│   ├── src/
│   │   ├── components/       # Reusable UI components (buttons, modals, tables)
│   │   ├── context/          # React context providers (Auth, Tenant)
│   │   ├── hooks/            # Custom React hooks
│   │   ├── layouts/          # Authentication & Dashboard layout shells
│   │   ├── pages/            # View pages (Dashboard, Landing, Auth, Tenders)
│   │   ├── services/         # Axios API client & interceptors
│   │   ├── App.jsx           # React Router configuration
│   │   ├── main.jsx          # React entry point
│   │   └── index.css         # Global Tailwind directives
│   ├── docs/                 # Frontend architecture & UI/UX specs
│   └── package.json          # Frontend dependencies & scripts
└── package.json              # Monorepo management scripts
```

---

## Installation & Startup Instructions

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or connection string to MongoDB Atlas.

### 1. Install Dependencies
```bash
# Install root, backend, and frontend dependencies
npm run install:all
```
*(Or install individually: `cd backend && npm install`, then `cd frontend && npm install`)*

### 2. Configure Environment Variables
- **Backend**: Copy `backend/.env.example` to `backend/.env` and update values if needed.
- **Frontend**: Copy `frontend/.env.example` to `frontend/.env` if custom API base URL is required.

### 3. Run Development Servers
- **Start Backend API** (Port 5000):
  ```bash
  npm run dev:backend
  ```
- **Start Frontend Vite SPA** (Port 3000):
  ```bash
  npm run dev:frontend
  ```

---

## Testing & Validation
- **Run Backend Integration Tests**:
  ```bash
  npm run test:backend
  ```
- **Health-Check API Endpoint**:
  GET `http://localhost:5000/` or `http://localhost:5000/api/v1/auth/me`

---

## License
&copy; 2026 BidTender (BidPilot). All rights reserved.
