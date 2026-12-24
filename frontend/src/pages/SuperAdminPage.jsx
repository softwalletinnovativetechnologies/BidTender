import React, { useState, useEffect } from 'react';
import { 
  Shield, Building, Users, CheckCircle2, XCircle, Search, Filter, 
  ChevronLeft, ChevronRight, AlertTriangle, Eye, RefreshCw, X, Calendar, Mail, Phone, Globe, Lock, UserCheck, Activity, FileText
} from 'lucide-react';
import api from '../services/api';

export default function SuperAdminPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const limit = 10;

  const [selectedOrgId, setSelectedOrgId] = useState(null);
  const [orgDetails, setOrgDetails] = useState(null);
  const [orgUsers, setOrgUsers] = useState([]);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [suspendOrg, setSuspendOrg] = useState(null);
  const [suspendReason, setSuspendReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      setError('');
      const params = new URLSearchParams({ page, limit, sortBy, sortOrder });
      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);

      const res = await api.get('/admin/organizations?' + params.toString());
      if (res.success || res.data) {
        setData(res.data || res);
      }
    } catch (err) {
      setError(err.message || 'Access denied or failed to load super admin dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [page, search, statusFilter, sortBy, sortOrder]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput);
  };

  const handleViewDetails = async (orgId) => {
    setSelectedOrgId(orgId);
    setDetailsLoading(true);
    setOrgDetails(null);
    setOrgUsers([]);
    try {
      const [detailRes, usersRes] = await Promise.all([
        api.get('/admin/organizations/' + orgId),
        api.get('/admin/organizations/' + orgId + '/users')
      ]);
      if (detailRes.success || detailRes.data) setOrgDetails(detailRes.data || detailRes);
      if (usersRes.success || usersRes.data) setOrgUsers(usersRes.data || usersRes);
    } catch (err) {
      showToast(err.message || 'Failed to fetch organization details');
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleStatusChange = async (orgId, targetStatus, reasonText = '') => {
    if (targetStatus === 'suspended' && !reasonText.trim()) {
      alert('Please provide a mandatory suspension reason.');
      return;
    }
    setActionLoading(true);
    try {
      const payload = { status: targetStatus, reason: reasonText };
      const res = await api.patch('/admin/organizations/' + orgId + '/status', payload);
      if (res.success || res.message) {
        showToast('Organization successfully ' + (targetStatus === 'active' ? 'activated' : 'suspended'));
        setSuspendOrg(null);
        setSuspendReason('');
        fetchAdminData();
        if (selectedOrgId === orgId) {
          handleViewDetails(orgId);
        }
      }
    } catch (err) {
      alert(err.message || 'Failed to update organization status');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="p-16 text-center space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-slate-600 font-medium">Loading Platform Super Admin Tenant Panel...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto mt-16 p-8 bg-white rounded-2xl border border-red-200 shadow-xl text-center space-y-4">
        <div className="w-16 h-16 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto">
          <Shield className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Restricted Access</h2>
        <p className="text-sm text-slate-600 leading-relaxed">{error}</p>
        <p className="text-xs font-mono bg-slate-100 text-slate-500 py-1.5 px-3 rounded-lg inline-block">
          Required Role: Platform Super Admin (`super_admin`)
        </p>
      </div>
    );
  }

  const stats = data?.platformStats || { 
    totalOrganizations: 0, 
    activeOrganizations: 0, 
    suspendedOrganizations: 0, 
    pendingOrganizations: 0, 
    totalUsers: 0 
  };
  const organizations = data?.organizations || [];
  const pagination = data?.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 };

  return (
    <div className="space-y-6 pb-16 relative">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center space-x-3 border border-slate-800 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <span className="text-sm font-medium">{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700 uppercase tracking-wide">Super Admin</span>
            <span className="text-xs text-slate-400">|</span>
            <span className="text-xs text-slate-500">Platform Control & Tenant Management</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight mt-1">Tenant Organizations</h1>
          <p className="text-sm text-slate-500">Manage platform-wide tenant organizations, subscriptions, statuses, and audit records.</p>
        </div>
        <button 
          onClick={fetchAdminData}
          className="inline-flex items-center space-x-2 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl shadow-sm transition-all"
        >
          <RefreshCw className="w-4 h-4 text-slate-500" />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500">Total Organizations</span>
            <div className="mt-1 text-2xl font-bold text-slate-900">{stats.totalOrganizations}</div>
          </div>
          <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
            <Building className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500">Active</span>
            <div className="mt-1 text-2xl font-bold text-emerald-600">{stats.activeOrganizations}</div>
          </div>
          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500">Suspended</span>
            <div className="mt-1 text-2xl font-bold text-red-600">{stats.suspendedOrganizations}</div>
          </div>
          <div className="p-3 bg-red-50 rounded-xl text-red-600">
            <XCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500">Pending / Trial</span>
            <div className="mt-1 text-2xl font-bold text-amber-600">{stats.pendingOrganizations}</div>
          </div>
          <div className="p-3 bg-amber-50 rounded-xl text-amber-600">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between sm:col-span-2 lg:col-span-1">
          <div>
            <span className="text-xs font-medium text-slate-500">Total Users</span>
            <div className="mt-1 text-2xl font-bold text-purple-600">{stats.totalUsers}</div>
          </div>
          <div className="p-3 bg-purple-50 rounded-xl text-purple-600">
            <Users className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="flex-1 w-full md:max-w-md relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input 
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name, email, slug, reg #..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
          />
        </form>

        <div className="flex items-center space-x-3 w-full md:w-auto justify-end">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="pending">Pending / Trial</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-400">Sort:</span>
            <select
              value={sortBy + '_' + sortOrder}
              onChange={(e) => {
                const parts = e.target.value.split('_');
                setSortBy(parts[0]);
                setSortOrder(parts[1]);
              }}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="createdAt_desc">Newest First</option>
              <option value="createdAt_asc">Oldest First</option>
              <option value="name_asc">Name (A-Z)</option>
              <option value="name_desc">Name (Z-A)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Organizations Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Organization Directory ({pagination.total})</h3>
          <span className="text-xs text-slate-500">Showing page {pagination.page} of {pagination.totalPages}</span>
        </div>

        {organizations.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <Building className="w-12 h-12 text-slate-300 mx-auto" />
            <h4 className="text-base font-bold text-slate-700">No organizations found</h4>
            <p className="text-xs text-slate-500">Try adjusting your search query or status filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="px-6 py-3.5">Organization</th>
                  <th className="px-6 py-3.5">Owner</th>
                  <th className="px-6 py-3.5">Subscription</th>
                  <th className="px-6 py-3.5">Users</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Created</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {organizations.map((org) => {
                  const isSuspended = org.isDeleted;
                  return (
                    <tr key={org._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-900 text-sm">{org.name}</div>
                        <div className="text-slate-500 font-mono mt-0.5">{org.slug || org.registrationNumber || org._id}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-900">{org.owner?.name || 'N/A'}</div>
                        <div className="text-slate-500">{org.owner?.email || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 uppercase tracking-wide">
                          {org.subscriptionTier || 'free'}
                        </span>
                        <div className="text-[10px] text-slate-400 mt-1 uppercase">{org.subscriptionStatus || 'active'}</div>
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-700">
                        {org.registeredUserCount ?? '-'}
                      </td>
                      <td className="px-6 py-4">
                        {!isSuspended ? (
                          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-emerald-700 bg-emerald-50 font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            <span>Active</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-red-700 bg-red-50 font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                            <span>Suspended</span>
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        {new Date(org.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button 
                          onClick={() => handleViewDetails(org._id)}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition-colors inline-flex items-center space-x-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </button>
                        {!isSuspended ? (
                          <button 
                            onClick={() => setSuspendOrg(org)}
                            className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 font-semibold rounded-lg transition-colors"
                          >
                            Suspend
                          </button>
                        ) : (
                          <button 
                            onClick={() => handleStatusChange(org._id, 'active')}
                            className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold rounded-lg transition-colors"
                          >
                            Activate
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between bg-slate-50/50">
            <div className="text-xs text-slate-500">
              Page <span className="font-semibold">{pagination.page}</span> of <span className="font-semibold">{pagination.totalPages}</span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setPage(p => Math.max(p - 1, 1))}
                disabled={pagination.page <= 1}
                className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 disabled:opacity-40 hover:bg-slate-50 transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage(p => Math.min(p + 1, pagination.totalPages))}
                disabled={pagination.page >= pagination.totalPages}
                className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 disabled:opacity-40 hover:bg-slate-50 transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Organization Details Modal / Drawer */}
      {selectedOrgId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-end animate-fade-in">
          <div className="bg-white w-full max-w-2xl h-full shadow-2xl flex flex-col overflow-y-auto animate-slide-left">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Building className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Organization Details</h2>
                  <p className="text-xs text-slate-500">Comprehensive overview of tenant records & users</p>
                </div>
              </div>
              <button 
                onClick={() => { setSelectedOrgId(null); setOrgDetails(null); }}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {detailsLoading ? (
              <div className="p-16 text-center space-y-4 my-auto">
                <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-slate-500 font-medium">Loading organization profile...</p>
              </div>
            ) : orgDetails ? (
              <div className="p-6 space-y-6 flex-1">
                {/* Basic Info */}
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">{orgDetails.name}</h3>
                    <span className={'px-2.5 py-1 rounded-full text-xs font-semibold ' + (!orgDetails.isDeleted ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700')}>
                      {!orgDetails.isDeleted ? 'Active Tenant' : 'Suspended Tenant'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-slate-400">Slug / Reg Number:</span>
                      <div className="font-mono font-medium text-slate-800 mt-0.5">{orgDetails.slug || orgDetails.registrationNumber || 'N/A'}</div>
                    </div>
                    <div>
                      <span className="text-slate-400">Subscription Tier:</span>
                      <div className="font-semibold text-indigo-600 uppercase mt-0.5">{orgDetails.subscriptionTier || 'Free'} ({orgDetails.subscriptionStatus || 'active'})</div>
                    </div>
                    <div>
                      <span className="text-slate-400">Email:</span>
                      <div className="font-medium text-slate-800 mt-0.5">{orgDetails.email || 'N/A'}</div>
                    </div>
                    <div>
                      <span className="text-slate-400">Phone:</span>
                      <div className="font-medium text-slate-800 mt-0.5">{orgDetails.phone || 'N/A'}</div>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-400">Website / Address:</span>
                      <div className="font-medium text-slate-800 mt-0.5">{orgDetails.website || orgDetails.address || 'N/A'}</div>
                    </div>
                  </div>
                </div>

                {/* Owner Information */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Organization Owner</h4>
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-700 font-bold flex items-center justify-center text-sm">
                      {orgDetails.owner?.name?.[0] || 'O'}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{orgDetails.owner?.name || 'N/A'}</div>
                      <div className="text-xs text-slate-500">{orgDetails.owner?.email || 'N/A'}</div>
                    </div>
                  </div>
                </div>

                {/* Registered Users */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Registered Users ({orgUsers.length})</h4>
                  </div>
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden divide-y divide-slate-100">
                    {orgUsers.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-500">No users found for this organization.</div>
                    ) : (
                      orgUsers.map((member) => (
                        <div key={member._id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 font-bold flex items-center justify-center text-xs">
                              {member.user?.name?.[0] || 'U'}
                            </div>
                            <div>
                              <div className="text-xs font-bold text-slate-900">{member.user?.name || 'Unknown User'}</div>
                              <div className="text-[11px] text-slate-500">{member.user?.email || 'N/A'}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 uppercase">{member.role || 'member'}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Recent Audit Logs */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Recent Audit Logs</h4>
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden divide-y divide-slate-100">
                    {!orgDetails.recentAuditLogs || orgDetails.recentAuditLogs.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-500">No audit logs recorded for this tenant.</div>
                    ) : (
                      orgDetails.recentAuditLogs.map((log) => (
                        <div key={log._id} className="p-4 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[11px] font-bold text-indigo-600">{log.action}</span>
                            <span className="text-[10px] text-slate-400">{new Date(log.createdAt).toLocaleString()}</span>
                          </div>
                          <p className="text-xs text-slate-600">{log.details || 'System action executed'}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-16 text-center text-slate-500">Failed to load organization details.</div>
            )}
          </div>
        </div>
      )}

      {/* Mandatory Suspension Reason Dialog */}
      {suspendOrg && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-5 border border-slate-200">
            <div className="flex items-center space-x-3 text-red-600">
              <div className="p-3 bg-red-50 rounded-xl">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Suspend Organization</h3>
                <p className="text-xs text-slate-500">{suspendOrg.name}</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Suspending this tenant organization will immediately block access for all associated users. A mandatory suspension reason is required for audit logs.
            </p>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Suspension Reason <span className="text-red-500">*</span></label>
              <textarea
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
                placeholder="Enter detailed reason for tenant suspension..."
                rows={3}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-red-500 focus:bg-white transition-all"
                required
              />
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => { setSuspendOrg(null); setSuspendReason(''); }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading || !suspendReason.trim()}
                onClick={() => handleStatusChange(suspendOrg._id, 'suspended', suspendReason)}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all disabled:opacity-50"
              >
                {actionLoading ? 'Suspending...' : 'Confirm Suspension'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
