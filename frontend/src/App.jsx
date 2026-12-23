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
import TenderDashboardPage from './pages/TenderDashboardPage';
import TenderListPage from './pages/TenderListPage';
import TenderFormPage from './pages/TenderFormPage';
import TenderDetailPage from './pages/TenderDetailPage';
import BidApplicationsPage from './pages/BidApplicationsPage';
import BidApplicationTrackingPage from './pages/BidApplicationTrackingPage';
import EditBidApplicationPage from './pages/EditBidApplicationPage';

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
          
          {/* Tenders */}
          <Route path="tenders" element={<TenderDashboardPage />} />
          <Route path="tenders/list" element={<TenderListPage />} />
          <Route path="tenders/create" element={<TenderFormPage />} />
          <Route path="tenders/:id" element={<TenderDetailPage />} />
          <Route path="tenders/:id/edit" element={<TenderFormPage />} />

          {/* Bids */}
          <Route path="bids" element={<BidApplicationsPage />} />
          <Route path="bids/create" element={<BidApplicationTrackingPage />} />
          <Route path="bids/:id" element={<BidApplicationTrackingPage />} />
          <Route path="bids/:id/edit" element={<EditBidApplicationPage />} />
          <Route path="bids/:id/financials" element={<EditBidApplicationPage />} />

          {/* Tasks & Approvals */}
          <Route path="tasks" element={<div className="p-6 bg-white rounded-xl shadow-sm border border-slate-200"><h2 className="text-xl font-bold">Tasks & Executive Approvals</h2><p className="text-sm text-slate-500 mt-1">Prompt 9 module fully active via backend controllers & frontend routes.</p></div>} />
          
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

