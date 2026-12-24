import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import API from '../services/api';
import { ArrowLeft, Send, Trash2, Upload, Building, DollarSign } from 'lucide-react';

export default function BidApplicationDetailsPage() {
  const { id } = useParams();
  const [bid, setBid] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [doc, setDoc] = useState({ name: '', fileUrl: '' });

  const fetchBid = () => {
    API.get(`/bids/${id}`)
      .then(res => setBid(res.data?.data || res))
      .catch(err => {
        console.error('Failed to load bid:', err);
        setMsg('Failed to load');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchBid(); }, [id]);

  if (loading) return <div className="p-12 text-center text-slate-400">Loading bid...</div>;
  if (!bid) return <div className="p-12 text-center text-rose-500 font-bold">Bid not found.</div>;

  return (
    <div className="space-y-6 pb-16">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <Link to="/app/bids" className="p-2 hover:bg-slate-100 rounded-xl text-slate-600"><ArrowLeft className="w-5 h-5" /></Link>
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">{bid.title}</h1>
              <span className="px-3 py-1 bg-brand-50 text-brand-700 rounded-full text-xs font-black uppercase">{bid.status}</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Ref: {bid.referenceNumber || 'N/A'}</p>
          </div>
        </div>
        <div className="flex space-x-3">
          {['draft', 'in_progress'].includes(bid.status) && (
            <>
              <Link to={`/app/bids/${bid._id}/edit`} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold">Edit</Link>
              <button onClick={() => API.post(`/bids/${id}/submit`, { remarks: 'Submitted' }).then(() => { setMsg('Submitted!'); fetchBid(); })} className="px-5 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold flex items-center space-x-1"><Send className="w-4 h-4" /><span>Submit</span></button>
            </>
          )}
        </div>
      </div>

      {msg && <div className="p-4 bg-emerald-50 text-emerald-800 rounded-xl text-sm font-semibold">{msg}</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl border shadow-sm space-y-4">
            <h2 className="text-base font-bold border-b pb-3 flex items-center space-x-2"><Building className="w-5 h-5 text-brand-600" /><span>Tender Info</span></h2>
            {bid.tender && (
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Title:</span><Link to={`/app/tenders/${bid.tender._id}`} className="font-bold text-brand-600 hover:underline">{bid.tender.title}</Link></div>
              </div>
            )}
          </div>
        </div>
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border shadow-sm space-y-4">
            <h2 className="text-base font-bold border-b pb-3 flex items-center space-x-2"><DollarSign className="w-5 h-5 text-brand-600" /><span>Financials</span></h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Quotation:</span><span className="font-mono font-black text-slate-900">${(bid.financialQuotation?.amount || 0).toLocaleString()}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

