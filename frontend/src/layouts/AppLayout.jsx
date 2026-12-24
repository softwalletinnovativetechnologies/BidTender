import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, FileText, Briefcase, CheckSquare, BarChart3, 
  Settings, LogOut, Shield, Building2, Award, FolderArchive, 
  Menu, X, Bell, Search
} from 'lucide-react';

export default function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('bidtender_token');
    localStorage.removeItem('bidtender_org_id');
    navigate('/auth/login');
  };

  const navItems = [
    { path: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard, color: 'text-[#14B8A6]' },
    { path: '/app/company/profile', label: 'Company Profile', icon: Building2, color: 'text-teal-400' },
    { path: '/app/company/qualifications', label: 'Qualifications', icon: Award, color: 'text-amber-400' },
    { path: '/app/company/documents', label: 'Document Repository', icon: FolderArchive, color: 'text-indigo-400' },
    { path: '/app/tenders', label: 'Tenders & Discovery', icon: FileText, color: 'text-teal-300' },
    { path: '/app/bids', label: 'Bid Workspace', icon: Briefcase, color: 'text-emerald-400' },
    { path: '/app/tasks', label: 'Tasks & Approvals', icon: CheckSquare, color: 'text-amber-400' },
    { path: '/app/analytics', label: 'Analytics', icon: BarChart3, color: 'text-purple-400' },
    { path: '/app/settings/organization', label: 'Settings', icon: Settings, color: 'text-slate-400' },
    { path: '/admin/organizations', label: 'Super Admin', icon: Shield, color: 'text-rose-400' },
  ];

  const isActive = (path) => {
    if (path === '/app/dashboard') {
      return location.pathname === '/app/dashboard';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="flex h-screen bg-[#0B1215] text-[#F1F5F9] overflow-hidden selection:bg-[#14B8A6] selection:text-white">
      <aside 
        className={`hidden md:flex flex-col bg-[#0D171B] text-slate-300 border-r border-[#26383D] transition-all duration-300 ease-in-out z-30 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 border-b border-[#26383D] flex items-center justify-between">
          {!sidebarCollapsed ? (
            <div className="flex items-center space-x-3 overflow-hidden">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#14B8A6] to-[#5EEAD4] text-[#0B1215] flex items-center justify-center font-black text-lg shadow-md shrink-0">
                BP
              </div>
              <div className="truncate">
                <span className="font-bold text-white tracking-wide text-base block leading-tight">BidPilot</span>
                <span className="text-[11px] text-[#5EEAD4] font-medium tracking-wider uppercase block">Enterprise AI</span>
              </div>
            </div>
          ) : (
            <div className="mx-auto">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#14B8A6] to-[#5EEAD4] text-[#0B1215] flex items-center justify-center font-black text-lg shadow-md">
                BP
              </div>
            </div>
          )}

          <button 
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#162429] transition-colors hidden md:block"
            title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                title={sidebarCollapsed ? item.label : undefined}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group relative ${
                  active 
                    ? 'bg-[#14B8A6] text-[#0B1215] shadow-md shadow-teal-900/30 font-semibold' 
                    : 'text-slate-300 hover:bg-[#162429] hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 transition-transform group-hover:scale-110 ${active ? 'text-[#0B1215]' : item.color}`} />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                {active && !sidebarCollapsed && (
                  <div className="absolute right-2 w-1.5 h-1.5 rounded-full bg-[#0B1215]" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#1E293B] bg-[#172554]">
          {!sidebarCollapsed ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3 overflow-hidden pr-2">
                <div className="w-9 h-9 rounded-lg bg-[#2563EB] text-white flex items-center justify-center font-bold text-sm shrink-0 border border-blue-400/30">
                  U
                </div>
                <div className="truncate">
                  <p className="text-xs font-semibold text-white truncate">Enterprise User</p>
                  <p className="text-[11px] text-slate-400 truncate">Workspace Admin</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex justify-center">
              <button
                onClick={handleLogout}
                className="p-2.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 md:hidden flex">
          <div className="w-72 bg-[#172554] text-slate-300 flex flex-col h-full shadow-2xl">
            <div className="p-4 border-b border-[#1E293B] flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#2563EB] to-[#06B6D4] text-white flex items-center justify-center font-black text-md">
                  BP
                </div>
                <div>
                  <span className="font-bold text-white tracking-wide block">BidPilot</span>
                  <span className="text-[11px] text-cyan-400">Enterprise AI</span>
                </div>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="p-2 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center space-x-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                      active ? 'bg-[#2563EB] text-white font-semibold' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${active ? 'text-white' : item.color}`} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="p-4 border-t border-[#1E293B]">
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-slate-800 hover:bg-rose-900/40 hover:text-rose-300 rounded-lg text-slate-300 transition-colors text-sm font-medium"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-[#E2E8F0] flex items-center justify-between px-6 z-20 shadow-subtle">
          <div className="flex items-center space-x-4">
            <button onClick={() => setMobileMenuOpen(true)} className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 md:hidden">
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center space-x-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Tenant:</span>
              <span className="px-3 py-1 bg-brand-50 text-[#2563EB] font-semibold text-xs rounded-full border border-brand-200 shadow-sm flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse" />
                <span>Enterprise Workspace</span>
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="relative hidden lg:block w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search tenders, bids, tasks..." 
                className="w-full pl-9 pr-4 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] text-[#0F172A] placeholder-slate-400 transition-all"
              />
            </div>

            <div className="relative">
              <button 
                onClick={() => { setNotificationsOpen(!notificationsOpen); setProfileDropdownOpen(false); }}
                className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 relative transition-colors"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#06B6D4] rounded-full ring-2 ring-white" />
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-dropdown border border-slate-200 py-2 z-50">
                  <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                    <span className="font-semibold text-sm text-[#0F172A]">Notifications</span>
                    <span className="text-[11px] font-medium text-[#2563EB] bg-blue-50 px-2 py-0.5 rounded-full">3 New</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    <div className="px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer">
                      <p className="text-xs font-semibold text-[#0F172A]">New Tender Matching Profile</p>
                      <p className="text-xs text-slate-500 mt-0.5">Cloud Infrastructure Modernization RFP posted.</p>
                      <span className="text-[10px] text-slate-400 mt-1 block">10 mins ago</span>
                    </div>
                    <div className="px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer">
                      <p className="text-xs font-semibold text-[#0F172A]">Executive Approval Required</p>
                      <p className="text-xs text-slate-500 mt-0.5">Bid pricing review for Metro Rail Project.</p>
                      <span className="text-[10px] text-slate-400 mt-1 block">1 hour ago</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="h-6 w-[1px] bg-slate-200" />

            <div className="relative">
              <button 
                onClick={() => { setProfileDropdownOpen(!profileDropdownOpen); setNotificationsOpen(false); }}
                className="flex items-center space-x-3 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#172554] to-[#2563EB] text-white flex items-center justify-center font-bold text-sm shadow-sm ring-2 ring-slate-200">
                  EU
                </div>
                <div className="hidden md:block text-left">
                  <span className="text-xs font-bold text-[#0F172A] block leading-tight">Enterprise User</span>
                  <span className="text-[11px] text-slate-500 block">admin@bidpilot.ai</span>
                </div>
              </button>

              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-dropdown border border-slate-200 py-1.5 z-50">
                  <div className="px-4 py-2.5 border-b border-slate-100">
                    <p className="text-xs font-bold text-[#0F172A]">Enterprise Workspace</p>
                    <p className="text-[11px] text-slate-500 truncate">admin@bidpilot.ai</p>
                  </div>
                  <Link 
                    to="/app/company/profile" 
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center space-x-2 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <Building2 className="w-4 h-4 text-slate-400" />
                    <span>Company Profile</span>
                  </Link>
                  <Link 
                    to="/app/settings/organization" 
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center space-x-2 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <Settings className="w-4 h-4 text-slate-400" />
                    <span>Organization Settings</span>
                  </Link>
                  <div className="h-[1px] bg-slate-100 my-1" />
                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-2 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-[#F8FAFC]">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
