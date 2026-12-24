import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { ArrowLeft, Save, Send, AlertCircle, CheckCircle } from 'lucide-react';

export default function CreateBidApplicationPage() {
  const navigate = useNavigate();
  const [tenders, setTenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [form, setForm] = useState({
    tender: '',
    title: '',
    quotationAmount: '',
    technicalProposal: '',
    remarks: ''
  });

  useEffect(() => {
    setLoading(true);
    API.get('/tenders?limit=100')
      .then(res => {
        const list = res.data || [];
        setTenders(list);
        if (list.length > 0) {
          setForm(f => ({ ...f, tender: list[0]._id, title: `Proposal: ${list[0].title}` }));
        }
      })
      .catch(err => setErrorMsg(err.message || 'Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e, submitNow = false) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!form.tender) {
      setErrorMsg('Please select a tender');
      return;
    }
    try {
      const payload = {
        tender: form.tender,
        title: form.title,
        status: submitNow ? 'submitted' : 'draft',
        financialQuotation: { amount: parseFloat(form.quotationAmount) || 0, currency: 'USD' },
        technicalProposal: form.technicalProposal,
        remarks: form.remarks
      };
      const res = await API.post('/bids', payload);
      const bidId = res.data.data?._id || res.data._id;
      if (submitNow) {
        await API.post(`/bids/${bidId}/submit`, { remarks: 'Submitted' });
      }
      setSuccessMsg('Bid created!');
      setTimeout(() => navigate(`/app/bids/${bidId}`), 1000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to create');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <div className="flex items-center space-x-3">
        <Link to="/app/bids" className="p-2 hover:bg-slate-100 rounded-xl text-slate-600"><ArrowLeft className="w-5 h-5" /></Link>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Create Bid Application</h1>
      </div>

      {errorMsg && <div className="p-4 bg-rose-50 text-rose-800 rounded-xl text-sm font-semibold flex items-center space-x-2"><AlertCircle className="w-5 h-5"/><span>{errorMsg}</span></div>}
      {successMsg && <div className="p-4 bg-emerald-50 text-emerald-800 rounded-xl text-sm font-semibold flex items-center space-x-2"><CheckCircle className="w-5 h-5"/><span>{successMsg}</span></div>}

      <form onSubmit={e => handleSubmit(e, false)} className="space-y-6">
        <div className="bg-white p-6 rounded-2xl border shadow-sm space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Select Tender *</label>
            {loading ? (
              <div className="p-3 bg-slate-50 border rounded-xl text-xs text-slate-400">Loading tenders...</div>
            ) : tenders.length === 0 ? (
              <div className="p-4 bg-amber-50 text-amber-800 rounded-xl text-xs font-semibold flex items-center justify-between">
                <span>No eligible tenders available.</span>
                <Link to="/app/tenders/new" className="px-3 py-1 bg-amber-600 text-white rounded-lg font-bold">New Tender</Link>
              </div>
            ) : (
              <select
                required
                value={form.tender}
                onChange={e => {
                  const tId = e.target.value;
                  const t = tenders.find(item => item._id === tId);
                  setForm({ ...form, tender: tId, title: t ? `Proposal: ${t.title}` : form.title });
                }}
                className="w-full px-4 py-2.5 bg-slate-50 border rounded-xl text-sm"
              >
                <option value="">-- Choose Tender --</option>
                {tenders.map(t => (
                  <option key={t._id} value={t._id}>{t.title} ({t.tenderNumber})</option>
                ))}
              </select>
            )}
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Bid Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-50 border rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Quotation Amount ($) *</label>
            <input
              type="number"
              required
              step="0.01"
              value={form.quotationAmount}
              onChange={e => setForm({ ...form, quotationAmount: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-50 border rounded-xl text-sm font-mono font-bold"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-4">
          <Link to="/app/bids" className="px-6 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-semibold text-sm">Cancel</Link>
          <button type="submit" className="px-6 py-2.5 bg-slate-800 text-white rounded-xl font-semibold text-sm flex items-center space-x-2">
            <Save className="w-4 h-4" /><span>Save Draft</span>
          </button>
        </div>
      </form>
    </div>
  );
}

