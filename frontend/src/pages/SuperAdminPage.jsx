import React, { useState, useEffect } from 'react';
import { Shield, Building, Users, CheckCircle, XCircle } from 'lucide-react';
import api from '../services/api';

export default function SuperAdminPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/v1/admin/organizations');
      if (res.data.success) setData(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Access denied or failed to load super admin dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAdminData(); }, []);

  const handleToggleStatus = async (orgId, currentIsDeleted) => {
    try {
      const res = await api.put(`/api/v1/admin/organizations/${orgId}/status`, { isActive: currentIsDeleted });
      if (res.data.success) fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update organization status');
    }
  };

  if (loading && !data) return <div className="p-8 text-center text-slate-500">Loading Super Admin control panel...</div>;

  if (error) {
    return (
      <div className="p-8 bg-white rounded-xl border border-red-200 shadow-sm text-center space-y-3">
        <Shield className="w-12 h-12 text-red-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">Restricted Access</h2>
        <p className="text-sm text-slate-600">{error}</p>
        <p className="text-xs text-slate-400">Requires Super Admin role (`super_admin`).</p>
      </div>
    );
  }

  const stats = data?.platformStats || { totalOrganizations: 0, totalUsers: 0 };
  const organizations = data?.organizations || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-950 tracking-tight">Super Admin Control Panel</h1>
        <p className="text-sm text-slate-500 mt-1">Platform-wide statistics and tenant organization management.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div><span className="text-sm font-medium text-slate-500">Total Organizations</span><div className="mt-2 text-3xl font-bold text-slate-900">{stats.totalOrganizations}</div></div>
          <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600"><Building className="w-6 h-6" /></div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div><span className="text-sm font-medium text-slate-500">Total Users</span><div className="mt-2 text-3xl font-bold text-slate-900">{stats.totalUsers}</div></div>
          <div className="p-3 bg-purple-50 rounded-xl text-purple-600"><Users className="w-6 h-6" /></div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200"><h3 className="text-lg font-bold text-slate-900">Tenant Organizations</h3></div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="px-6 py-3">Organization Name</th>
                <th className="px-6 py-3">Owner</th>
                <th className="px-6 py-3">Subscription</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {organizations.map((org) => {
                const isActive = !org.isDeleted;
                return (
                  <tr key={org._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">{org.name}</td>
                    <td className="px-6 py-4 text-slate-600">{org.owner?.name || 'N/A'}</td>
                    <td className="px-6 py-4"><span className="px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 uppercase">{org.subscriptionTier || 'free'}</span></td>
                    <td className="px-6 py-4">{isActive ? <span className="text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full text-xs font-medium">Active</span> : <span className="text-red-700 bg-red-50 px-2.5 py-1 rounded-full text-xs font-medium">Deactivated</span>}</td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => handleToggleStatus(org._id, org.isDeleted)} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${isActive ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}`}>
                        {isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}