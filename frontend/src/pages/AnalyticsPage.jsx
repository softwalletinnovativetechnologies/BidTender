import React, { useState, useEffect } from 'react';
import { BarChart3, Download, Filter, Calendar, TrendingUp, CheckCircle, Clock, FileText, Users } from 'lucide-react';
import api from '../services/api';

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [filters, setFilters] = useState({ startDate: '', endDate: '', status: '', category: '' });
  const [error, setError] = useState('');

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.status) params.append('status', filters.status);
      if (filters.category) params.append('category', filters.category);

      const res = await api.get(`/api/v1/analytics/summary?${params.toString()}`);
      if (res.data.success) {
        setSummary(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch analytics summary');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleApplyFilter = (e) => {
    e.preventDefault();
    fetchAnalytics();
  };

  const handleExportCsv = async () => {
    try {
      const response = await api.get('/api/v1/analytics/export-csv', { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'bidpilot_analytics_report.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to export CSV report');
    }
  };
  if (loading && !summary) {
    return <div className="p-8 text-center text-slate-500">Loading analytics & reports...</div>;
  }

  const tendersTotal = summary?.tenders?.total || 0;
  const bidsTotal = summary?.bids?.total || 0;
  const tasksTotal = summary?.tasks?.total || 0;
  const teamMembers = summary?.teamMembers || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Analytics & Executive Reports</h1>
          <p className="text-sm text-slate-500 mt-1">Real-time performance metrics, tender velocity, and exportable reports.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportCsv}
            className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV Report</span>
          </button>
        </div>
      </div>

      {error && <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-500">Total Tenders</span><FileText className="w-5 h-5 text-indigo-600" /></div>
          <div className="mt-4 text-3xl font-bold text-slate-900">{tendersTotal}</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-500">Bid Applications</span><BarChart3 className="w-5 h-5 text-purple-600" /></div>
          <div className="mt-4 text-3xl font-bold text-slate-900">{bidsTotal}</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-500">Active Tasks</span><Clock className="w-5 h-5 text-amber-600" /></div>
          <div className="mt-4 text-3xl font-bold text-slate-900">{tasksTotal}</div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-500">Team Members</span><Users className="w-5 h-5 text-emerald-600" /></div>
          <div className="mt-4 text-3xl font-bold text-slate-900">{teamMembers}</div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-slate-900">Tenders by Status</h3>
          <div className="space-y-3">
            {summary?.tenders?.byStatus?.map((item) => (
              <div key={item._id || 'unknown'} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <span className="text-sm font-medium text-slate-700 uppercase">{item._id || 'Unspecified'}</span>
                <span className="text-sm font-bold text-slate-900 bg-white px-3 py-1 rounded-md border border-slate-200">{item.count}</span>
              </div>
            ))}
            {(!summary?.tenders?.byStatus || summary.tenders.byStatus.length === 0) && (
              <p className="text-sm text-slate-400">No tender status distribution found.</p>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-lg font-bold text-slate-900">Bids by Status</h3>
          <div className="space-y-3">
            {summary?.bids?.byStatus?.map((item) => (
              <div key={item._id || 'unknown'} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <span className="text-sm font-medium text-slate-700 uppercase">{item._id || 'Unspecified'}</span>
                <span className="text-sm font-bold text-slate-900 bg-white px-3 py-1 rounded-md border border-slate-200">{item.count}</span>
              </div>
            ))}
            {(!summary?.bids?.byStatus || summary.bids.byStatus.length === 0) && (
              <p className="text-sm text-slate-400">No bid status distribution found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
