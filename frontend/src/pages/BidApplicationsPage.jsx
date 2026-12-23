import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { Briefcase, Plus, Search } from 'lucide-react';

export default function BidApplicationsPage() {
  const [dashboard, setDashboard] = useState(null);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/bids/dashboard')
      .then(res => setDashboard(res.data.data))
      .catch(() => {});
    API.get('/bids')
      .then(res => setBids(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const summary = dashboard?.summary || { total: 0, draft: 0, submitted: 0, underReview: 0, approved: 0, rejected: 0 };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Bid Applications Pipeline</h1>
          <p className="text-sm text-slate-500 mt-1">Manage organization proposals and tracking workflows.</p>
        </div>
        <Link to="/app/bids/create" className="px-5 py-2.5 bg-brand-600 text-white rounded-xl text-sm font-semibold flex items-center space-x-2">
          <Plus className="w-4 h-4" />
          <span>Create Bid Application</span>
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-xs font-semibold text-slate-400 uppercase">Total</p>
          <h3 className="text-2xl font-black text-slate-900 mt-1">{summary.total}</h3>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-xs font-semibold text-amber-600 uppercase">Drafts</p>
          <h3 className="text-2xl font-black text-slate-900 mt-1">{summary.draft}</h3>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-xs font-semibold text-blue-600 uppercase">Submitted</p>
          <h3 className="text-2xl font-black text-slate-900 mt-1">{summary.submitted}</h3>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-xs font-semibold text-indigo-600 uppercase">Under Review</p>
          <h3 className="text-2xl font-black text-slate-900 mt-1">{summary.underReview}</h3>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-xs font-semibold text-emerald-600 uppercase">Approved</p>
          <h3 className="text-2xl font-black text-slate-900 mt-1">{summary.approved}</h3>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-xs font-semibold text-rose-600 uppercase">Rejected</p>
          <h3 className="text-2xl font-black text-slate-900 mt-1">{summary.rejected}</h3>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading bids...</div>
        ) : bids.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <Briefcase className="w-12 h-12 text-slate-300 mx-auto" />
            <p className="text-slate-700 font-bold">No bid applications found</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">
                <th className="p-4">Bid Title</th>
                <th className="p-4">Tender</th>
                <th className="p-4">Quotation</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {bids.map(b => (
                <tr key={b._id} className="hover:bg-slate-50">
                  <td className="p-4 font-bold text-slate-900">{b.title}</td>
                  <td className="p-4 text-xs text-slate-600">{b.tender?.title || 'Tender'}</td>
                  <td className="p-4 font-mono text-xs">${(b.financialQuotation?.amount || 0).toLocaleString()}</td>
                  <td className="p-4"><span className="px-2.5 py-1 bg-slate-100 rounded-full text-xs font-bold">{b.status}</span></td>
                  <td className="p-4 text-right">
                    <Link to={`/app/bids/${b._id}`} className="px-3 py-1 bg-brand-50 text-brand-700 rounded-lg text-xs font-semibold">View</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
