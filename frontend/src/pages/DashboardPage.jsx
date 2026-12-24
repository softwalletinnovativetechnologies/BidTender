import React, { useState, useEffect } from 'react';
import { 
  FileText, Briefcase, CheckSquare, Users, TrendingUp, Award, 
  ArrowUpRight, Clock, CheckCircle2, AlertCircle, Sparkles 
} from 'lucide-react';
import api from '../services/api';

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        setLoading(true);
        const res = await api.get('/analytics/summary');
        if (res.success) {
          setSummary(res.data);
        }
      } catch (err) {
        setError(err.message || 'Failed to load dashboard analytics');
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  const tendersTotal = summary?.tenders?.total || 0;
  const bidsTotal = summary?.bids?.total || 0;
  const tasksTotal = summary?.tasks?.total || 0;
  const teamMembers = summary?.teamMembers || 0;

  const tenderStatuses = summary?.tenders?.byStatus || [];
  const bidStatuses = summary?.bids?.byStatus || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
        <p className="text-sm text-slate-500">Welcome back! Here is your organization's real-time tender and bid performance summary.</p>
      </div>

      {error && <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Tenders</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{tendersTotal}</h3>
            <span className="text-xs text-emerald-600 font-semibold mt-1 inline-block">Active organization tenders</span>
          </div>
          <div className="p-3 bg-brand-50 text-brand-600 rounded-xl">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Bid Applications</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{bidsTotal}</h3>
            <span className="text-xs text-brand-600 font-semibold mt-1 inline-block">Managed proposals</span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <Briefcase className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active Tasks</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{tasksTotal}</h3>
            <span className="text-xs text-amber-600 font-semibold mt-1 inline-block">Team assignments</span>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <CheckSquare className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Team Members</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{teamMembers}</h3>
            <span className="text-xs text-emerald-600 font-semibold mt-1 inline-block">Active collaborators</span>
          </div>
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Analytics Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-lg text-slate-900">Tender Status Distribution</h3>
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
          <h3 className="font-bold text-lg text-slate-900">Bid Status Distribution</h3>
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
