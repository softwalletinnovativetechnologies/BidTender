import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import AuthLayout from './layouts/AuthLayout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import CompanyProfilePage from './pages/CompanyProfilePage';
import QualificationsPage from './pages/QualificationsPage';
import DocumentRepositoryPage from './pages/DocumentRepositoryPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        
        {/* Auth Routes */}
        <Route path="/auth" element={<AuthLayout />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>

        {/* App Dashboard & Shell Routes */}
        <Route path="/app" element={<AppLayout />}>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="company/profile" element={<CompanyProfilePage />} />
          <Route path="company/qualifications" element={<QualificationsPage />} />
          <Route path="company/documents" element={<DocumentRepositoryPage />} />
          <Route path="tenders" element={<div className="p-6 bg-white rounded-xl shadow-sm border border-slate-200"><h2 className="text-xl font-bold">Tender Discovery & Listing</h2><p className="text-sm text-slate-500 mt-1">Prompt 7 module shell.</p></div>} />
          <Route path="bids" element={<div className="p-6 bg-white rounded-xl shadow-sm border border-slate-200"><h2 className="text-xl font-bold">Bid Application Pipeline</h2><p className="text-sm text-slate-500 mt-1">Prompt 8 module shell.</p></div>} />
          <Route path="tasks" element={<div className="p-6 bg-white rounded-xl shadow-sm border border-slate-200"><h2 className="text-xl font-bold">Tasks & Executive Approvals</h2><p className="text-sm text-slate-500 mt-1">Prompt 9 module shell.</p></div>} />
          <Route path="analytics" element={<div className="p-6 bg-white rounded-xl shadow-sm border border-slate-200"><h2 className="text-xl font-bold">Analytics Dashboard</h2><p className="text-sm text-slate-500 mt-1">Prompt 10 module shell.</p></div>} />
          <Route path="settings/organization" element={<div className="p-6 bg-white rounded-xl shadow-sm border border-slate-200"><h2 className="text-xl font-bold">Organization Settings</h2><p className="text-sm text-slate-500 mt-1">Tenant management shell.</p></div>} />
        </Route>

        {/* Super Admin Route */}
        <Route path="/admin/organizations" element={<div className="p-12"><h1 className="text-2xl font-bold">Platform Super Admin Tenant Panel</h1><p className="text-slate-500">Restricted system management shell.</p></div>} />

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
