import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { Briefcase, Plus, Search, Eye } from 'lucide-react';

export default function BidApplicationsPage() {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    API.get('/bids')
      .then(res => setBids(Array.isArray(res) ? res : (res.data || [])))
      .catch(err => console.error('Failed to load bids:', err))
      .finally(() => setLoading(false));
  }, []);

  const filtered = bids.filter(b => b.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6 pb-16">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Bid Applications Pipeline</h1>
          <p className="text-sm text-slate-500 mt-1">Manage organization proposals and workflows.</p>
        </div>
        <div className="flex space-x-3">
          <Link to="/app/bids/submitted" className="px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-sm font-semibold">Submitted</Link>
          <Link to="/app/bids/tracking" className="px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-sm font-semibold">Tracking</Link>
          <Link to="/app/bids/create" className="px-5 py-2.5 bg-brand-600 text-white rounded-xl text-sm font-semibold flex items-center space-x-2">
            <Plus className="w-4 h-4" /><span>Create Bid</span>
          </Link>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border shadow-sm flex">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search bids..." className="w-full pl-10 pr-4 py-2 bg-slate-50 border rounded-xl text-sm" />
        </div>
      </div>

      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading bids...</div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center space-y-3"><Briefcase className="w-12 h-12 text-slate-300 mx-auto" /><p className="text-slate-700 font-bold">No bid applications found</p></div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b text-xs font-bold text-slate-500 uppercase">
                <th className="p-4">Title</th>
                <th className="p-4">Tender</th>
                <th className="p-4">Quotation</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map(b => (
                <tr key={b._id} className="hover:bg-slate-50">
                  <td className="p-4 font-bold text-slate-900"><Link to={`/app/bids/${b._id}`} className="hover:underline">{b.title}</Link></td>
                  <td className="p-4 text-xs text-slate-600">{b.tender?.title || 'Tender'}</td>
                  <td className="p-4 font-mono text-xs">${(b.financialQuotation?.amount || 0).toLocaleString()}</td>
                  <td className="p-4"><span className="px-2.5 py-1 bg-slate-100 rounded-full text-xs font-bold uppercase">{b.status}</span></td>
                  <td className="p-4 text-right">
                    <Link to={`/app/bids/${b._id}`} className="p-1.5 hover:bg-slate-100 text-slate-600 rounded inline-flex"><Eye className="w-4 h-4"/></Link>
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
