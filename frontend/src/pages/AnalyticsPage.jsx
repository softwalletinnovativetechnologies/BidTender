import React, { useState, useEffect } from 'react';
import { BarChart3, Download, Clock, FileText, Users, AlertCircle } from 'lucide-react';
import api from '../services/api';

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/analytics/summary');
      if (res.success || res.data) {
        setSummary(res.data || res);
      }
    } catch (err) {
      if (err.status !== 429) {
        setError(err.message || 'Failed to fetch analytics summary');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleExportCsv = async () => {
    try {
      const data = await api.get('/analytics/export-csv', { responseType: 'blob' });
      const blob = new Blob([data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'bidpilot_analytics_report.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.message || 'Failed to export CSV report');
    }
  };

  if (loading && !summary) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  const overview = summary?.overview || {};
  const tendersTotal = overview.totalTenders ?? 0;
  const bidsTotal = overview.totalBidApplications ?? 0;
  const tasksTotal = summary?.tasks?.total ?? 0;
  const teamMembers = summary?.teamMembers ?? 0;

  const tendersByStatus = summary?.tenders?.byStatus || [];
  const bidsByStatus = summary?.bids?.byStatus || [];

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

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-500">Total Tenders</span><FileText className="w-5 h-5 text-indigo-600" /></div>
          <div className="mt-4 text-3xl font-bold text-slate-900">{tendersTotal}</div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-500">Bid Applications</span><BarChart3 className="w-5 h-5 text-purple-600" /></div>
          <div className="mt-4 text-3xl font-bold text-slate-900">{bidsTotal}</div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-500">Active Tasks</span><Clock className="w-5 h-5 text-amber-600" /></div>
          <div className="mt-4 text-3xl font-bold text-slate-900">{tasksTotal}</div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-500">Team Members</span><Users className="w-5 h-5 text-emerald-600" /></div>
          <div className="mt-4 text-3xl font-bold text-slate-900">{teamMembers}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900">Tenders by Status</h3>
          <div className="space-y-3">
            {tendersByStatus.map((item) => (
              <div key={item._id || 'unknown'} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <span className="text-sm font-medium text-slate-700 uppercase">{item._id || 'Unspecified'}</span>
                <span className="text-sm font-bold text-slate-900 bg-white px-3 py-1 rounded-lg border border-slate-200">{item.count}</span>
              </div>
            ))}
            {tendersByStatus.length === 0 && (
              <p className="text-sm text-slate-400 py-4 text-center">No tender status distribution found.</p>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900">Bids by Status</h3>
          <div className="space-y-3">
            {bidsByStatus.map((item) => (
              <div key={item._id || 'unknown'} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <span className="text-sm font-medium text-slate-700 uppercase">{item._id || 'Unspecified'}</span>
                <span className="text-sm font-bold text-slate-900 bg-white px-3 py-1 rounded-lg border border-slate-200">{item.count}</span>
              </div>
            ))}
            {bidsByStatus.length === 0 && (
              <p className="text-sm text-slate-400 py-4 text-center">No bid status distribution found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
