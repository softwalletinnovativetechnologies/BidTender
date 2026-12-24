import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { Briefcase, Eye, Clock, CheckCircle2 } from 'lucide-react';

export default function BidApplicationTrackingPage() {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/bids?limit=50')
      .then(res => setBids(Array.isArray(res) ? res : (res.data || [])))
      .catch(err => console.error('Failed to load tracking bids', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Bid Application Tracking & Pipeline</h1>
        <p className="text-sm text-slate-500 mt-1">Real-time status tracking across all organization bid submissions and reviews.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading tracking pipeline...</div>
        ) : bids.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <Briefcase className="w-12 h-12 text-slate-300 mx-auto" />
            <p className="text-slate-700 font-bold text-base">No bids in pipeline</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {bids.map(bid => (
              <div key={bid._id} className="p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 hover:bg-slate-50/60 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center space-x-3">
                    <Link to={`/app/bids/${bid._id}`} className="font-bold text-slate-900 hover:text-brand-600 text-base">
                      {bid.title}
                    </Link>
                    <span className="px-2.5 py-0.5 bg-slate-100 text-slate-700 rounded-full text-xs font-bold">
                      {bid.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Tender: <span className="font-semibold text-slate-700">{bid.tender?.title || 'Linked Tender'}</span> ({bid.tender?.tenderNumber})
                  </p>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <span className="text-xs text-slate-400 block uppercase">Quotation</span>
                    <span className="text-sm font-black text-slate-900 font-mono">
                      ${(bid.financialQuotation?.amount || 0).toLocaleString()}
                    </span>
                  </div>
                  <Link to={`/app/bids/${bid._id}`} className="px-4 py-2 bg-brand-50 hover:bg-brand-100 text-brand-700 rounded-xl text-xs font-semibold">
                    View Pipeline
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
