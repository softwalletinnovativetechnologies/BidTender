import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { Briefcase, Eye, Send, CheckCircle2, Clock } from 'lucide-react';

export default function MySubmittedBidsPage() {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/bids?status=submitted')
      .then(res => setBids(Array.isArray(res) ? res : (res.data || [])))
      .catch(err => console.error('Failed to load submitted bids', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">My Submitted Bids</h1>
        <p className="text-sm text-slate-500 mt-1">Review all proposals successfully submitted to tendering authorities.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading submitted bids...</div>
        ) : bids.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <Briefcase className="w-12 h-12 text-slate-300 mx-auto" />
            <p className="text-slate-700 font-bold text-base">No submitted bids found</p>
            <p className="text-xs text-slate-400">Complete and submit your draft bid applications to see them here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">
                  <th className="p-4">Bid Title</th>
                  <th className="p-4">Tender</th>
                  <th className="p-4">Quotation</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Submission Date</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {bids.map(bid => (
                  <tr key={bid._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-4 font-bold text-slate-900">{bid.title}</td>
                    <td className="p-4 text-xs font-semibold text-slate-700">{bid.tender?.title}</td>
                    <td className="p-4 font-mono font-semibold text-slate-800 text-xs">
                      ${(bid.financialQuotation?.amount || 0).toLocaleString()}
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 flex items-center space-x-1 w-fit">
                        <Send className="w-3 h-3" />
                        <span>{bid.status}</span>
                      </span>
                    </td>
                    <td className="p-4 text-xs text-slate-500">
                      {bid.submissionDate ? new Date(bid.submissionDate).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="p-4 text-right">
                      <Link to={`/app/bids/${bid._id}`} className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-lg inline-flex">
                        <Eye className="w-4 h-4" />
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
