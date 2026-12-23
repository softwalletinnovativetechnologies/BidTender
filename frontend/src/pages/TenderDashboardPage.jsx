import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { FileText, Plus, Clock, CheckCircle2, AlertCircle, Award, TrendingUp, Search, ArrowUpRight } from 'lucide-react';

export default function TenderDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await API.get('/tenders/dashboard');
      setDashboard(res.data);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to fetch tender dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-600"></div>
      </div>
    );
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
            <FileText className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Tender Management Dashboard</h1>
            <p className="text-sm text-slate-500">Monitor active tenders, submission deadlines, document extractions, and bid outcomes.</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Link
            to="/app/tenders/list"
            className="px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-semibold flex items-center space-x-2 transition-colors"
          >
            <Search className="w-4 h-4" />
            <span>Browse All Tenders</span>
          </Link>
          <Link
            to="/app/tenders/new"
            className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-semibold flex items-center space-x-2 shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create Tender</span>
          </Link>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-medium">{errorMsg}</span>
        </div>
      )}

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Tenders</p>
            <h3 className="text-3xl font-bold text-slate-900 mt-1">{summary.total}</h3>
            <p className="text-xs text-slate-400 mt-1">Across all categories</p>
          </div>
          <div className="p-3 bg-slate-100 text-slate-700 rounded-xl">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Active Tenders</p>
            <h3 className="text-3xl font-bold text-slate-900 mt-1">{summary.active}</h3>
            <p className="text-xs text-emerald-600 mt-1">Eligible for bidding</p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider">Upcoming Deadlines</p>
            <h3 className="text-3xl font-bold text-slate-900 mt-1">{summary.upcomingDeadlines}</h3>
            <p className="text-xs text-amber-600 mt-1">Due within 7 days</p>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Applied / Won</p>
            <h3 className="text-3xl font-bold text-slate-900 mt-1">{summary.applied} / <span className="text-emerald-600">{summary.won}</span></h3>
            <p className="text-xs text-blue-600 mt-1">Won rate tracking</p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Award className="w-6 h-6" />
          </div>
        </div>

      {/* Secondary Status Counts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between">
          <span className="text-sm font-medium text-slate-600">Expired Tenders</span>
          <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-bold">{summary.expired}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between">
          <span className="text-sm font-medium text-slate-600">Applied Tenders</span>
          <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold">{summary.applied}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between">
          <span className="text-sm font-medium text-slate-600">Won Tenders</span>
          <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold">{summary.won}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between">
          <span className="text-sm font-medium text-slate-600">Lost Tenders</span>
          <span className="px-2.5 py-1 bg-rose-50 text-rose-700 rounded-full text-xs font-bold">{summary.lost}</span>
        </div>
      </div>

      {/* Recent Tenders Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Recent Tenders</h2>
          <Link to="/app/tenders/list" className="text-sm font-semibold text-brand-600 hover:text-brand-700 flex items-center space-x-1">
            <span>View All</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {recentTenders.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <FileText className="w-12 h-12 text-slate-300 mx-auto" />
            <p className="text-slate-600 font-semibold">No tenders registered yet</p>
            <p className="text-xs text-slate-400">Create a tender or upload PDF documents to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="p-4">Tender Title & Ref</th>
                  <th className="p-4">Issuing Authority</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Estimated Value</th>
                  <th className="p-4">Submission Deadline</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {recentTenders.map((tender) => (
                  <tr key={tender._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-4">
                      <div className="font-semibold text-slate-900">{tender.title}</div>
                      <div className="text-xs text-slate-500 font-mono">{tender.tenderNumber}</div>
                    </td>
                    <td className="p-4 text-slate-700 text-xs">{tender.issuingAgency}</td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-semibold">
                        {tender.category || 'General'}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-xs font-bold text-slate-700">
                      ${(tender.estimatedValue?.amount || tender.estimatedValue || 0).toLocaleString()}
                    </td>
                    <td className="p-4 text-xs text-slate-600">
                      {new Date(tender.submissionDeadline).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        tender.status === 'Won' ? 'bg-emerald-100 text-emerald-800' :
                        tender.status === 'Published' ? 'bg-blue-100 text-blue-800' :
                        tender.status === 'Under Review' ? 'bg-amber-100 text-amber-800' :
                        tender.status === 'Applied' ? 'bg-indigo-100 text-indigo-800' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {tender.status || 'Draft'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <Link
                        to={`/app/tenders/${tender._id}`}
                        className="px-3 py-1.5 bg-brand-50 text-brand-700 hover:bg-brand-100 rounded-lg text-xs font-semibold transition-colors"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

      </div>

  }

  const summary = dashboard?.summary || { total: 0, active: 0, upcomingDeadlines: 0, expired: 0, applied: 0, won: 0, lost: 0 };
  const recentTenders = dashboard?.recentTenders || [];
