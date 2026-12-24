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
import TenderDetailPage from './pages/TenderDetailPage';
import TenderFormPage from './pages/TenderFormPage';
import BidApplicationsPage from './pages/BidApplicationsPage';
import CreateBidApplicationPage from './pages/CreateBidApplicationPage';
import BidApplicationDetailsPage from './pages/BidApplicationDetailsPage';
import EditBidApplicationPage from './pages/EditBidApplicationPage';
import MySubmittedBidsPage from './pages/MySubmittedBidsPage';
import BidApplicationTrackingPage from './pages/BidApplicationTrackingPage';
import TasksAndApprovalsPage from './pages/TasksAndApprovalsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import OrganizationSettingsPage from './pages/OrganizationSettingsPage';
import SuperAdminPage from './pages/SuperAdminPage';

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
          <Route path="tenders" element={<TenderDashboardPage />} />
          <Route path="tenders/dashboard" element={<TenderDashboardPage />} />
          <Route path="tenders/list" element={<TenderListPage />} />
          <Route path="tenders/new" element={<TenderFormPage />} />
          <Route path="tenders/:id" element={<TenderDetailPage />} />
          <Route path="tenders/:id/edit" element={<TenderFormPage />} />
          <Route path="bids" element={<BidApplicationsPage />} />
          <Route path="bids/create" element={<CreateBidApplicationPage />} />
          <Route path="bids/new" element={<CreateBidApplicationPage />} />
          <Route path="bids/submitted" element={<MySubmittedBidsPage />} />
          <Route path="bids/tracking" element={<BidApplicationTrackingPage />} />
          <Route path="bids/:id" element={<BidApplicationDetailsPage />} />
          <Route path="bids/:id/edit" element={<EditBidApplicationPage />} />
          <Route path="tasks" element={<TasksAndApprovalsPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="settings/organization" element={<OrganizationSettingsPage />} />
        </Route>

        {/* Super Admin Route */}
        <Route path="/admin/organizations" element={<SuperAdminPage />} />

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}



