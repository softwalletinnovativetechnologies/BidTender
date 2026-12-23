import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileText, Briefcase, CheckSquare, BarChart3, Settings, LogOut, Shield, Building2, Award, FolderArchive } from 'lucide-react';

export default function AppLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('bidtender_token');
    localStorage.removeItem('bidtender_org_id');
    navigate('/auth/login');
  };

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800">
        <div className="p-5 border-b border-slate-800 flex items-center space-x-3">
          <div className="bg-brand-600 text-white p-2 rounded-lg font-bold text-lg">BT</div>
          <div>
            <h1 className="font-bold text-white tracking-wide">BidTender</h1>
            <p className="text-xs text-slate-400">AI Bidding Platform</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <Link to="/app/dashboard" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-slate-800 hover:text-white transition-colors">
            <LayoutDashboard className="w-5 h-5 text-brand-500" />
            <span>Dashboard</span>
          </Link>
          <Link to="/app/company/profile" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-slate-800 hover:text-white transition-colors">
            <Building2 className="w-5 h-5 text-cyan-400" />
            <span>Company Profile</span>
          </Link>
          <Link to="/app/company/qualifications" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-slate-800 hover:text-white transition-colors">
            <Award className="w-5 h-5 text-amber-400" />
            <span>Qualifications</span>
          </Link>
          <Link to="/app/company/documents" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-slate-800 hover:text-white transition-colors">
            <FolderArchive className="w-5 h-5 text-indigo-400" />
            <span>Document Repository</span>
          </Link>
          <Link to="/app/tenders" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-slate-800 hover:text-white transition-colors">
            <FileText className="w-5 h-5 text-blue-400" />
            <span>Tenders & Discovery</span>
          </Link>
          <Link to="/app/bids" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-slate-800 hover:text-white transition-colors">
            <Briefcase className="w-5 h-5 text-emerald-400" />
            <span>Bid Workspace</span>
          </Link>
          <Link to="/app/tasks" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-slate-800 hover:text-white transition-colors">
            <CheckSquare className="w-5 h-5 text-amber-400" />
            <span>Tasks & Approvals</span>
          </Link>
          <Link to="/app/analytics" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-slate-800 hover:text-white transition-colors">
            <BarChart3 className="w-5 h-5 text-purple-400" />
            <span>Analytics</span>
          </Link>
          <Link to="/app/settings/organization" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-slate-800 hover:text-white transition-colors">
            <Settings className="w-5 h-5 text-slate-400" />
            <span>Settings</span>
          </Link>
          <Link to="/admin/organizations" className="flex items-center space-x-3 px-3 py-2.5 rounded-lg hover:bg-slate-800 hover:text-white transition-colors">
            <Shield className="w-5 h-5 text-rose-400" />
            <span>Super Admin</span>
          </Link>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-slate-800 hover:bg-rose-900/40 hover:text-rose-300 rounded-lg text-slate-300 transition-colors text-sm"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-10">
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-slate-500">Active Tenant:</span>
            <span className="px-3 py-1 bg-brand-50 text-brand-700 font-semibold text-sm rounded-full border border-brand-200">
              Enterprise Workspace
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <div className="w-9 h-9 bg-brand-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
              U
            </div>
          </div>
        </header>

        {/* Viewport Outlet */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
