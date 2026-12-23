import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { ArrowLeft, Save, Send } from 'lucide-react';

export default function EditBidApplicationPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    referenceNumber: '',
    description: '',
    financialQuotation: { amount: '', currency: 'USD' }
  });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    API.get(`/bids/${id}`)
      .then(res => {
        const b = res.data.data;
        setFormData({
          title: b.title || '',
          referenceNumber: b.referenceNumber || '',
          description: b.description || '',
          financialQuotation: {
            amount: b.financialQuotation?.amount || b.bidAmount?.amount || '',
            currency: b.financialQuotation?.currency || 'USD'
          }
        });
      })
      .catch(() => setErrorMsg('Failed to load bid'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e, submitNow = false) => {
    e.preventDefault();
    try {
      setLoading(true);
      const payload = {
        ...formData,
        financialQuotation: {
          ...formData.financialQuotation,
          amount: parseFloat(formData.financialQuotation.amount) || 0
        },
        bidAmount: {
          amount: parseFloat(formData.financialQuotation.amount) || 0,
          currency: formData.financialQuotation.currency
        }
      };
      await API.put(`/bids/${id}`, payload);
      if (submitNow) {
        await API.post(`/bids/${id}/submit`, { comment: 'Submitted on update' });
      }
      setSuccessMsg('Bid updated successfully!');
      setTimeout(() => navigate(`/app/bids/${id}`), 1500);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update bid');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !formData.title) {
    return <div className="p-12 text-center text-slate-400">Loading bid...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center space-x-3">
        <Link to={`/app/bids/${id}`} className="p-2 hover:bg-slate-100 rounded-xl text-slate-600">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Edit Bid Application</h1>
      </div>

      {errorMsg && <div className="p-4 bg-rose-50 text-rose-800 rounded-xl text-sm font-semibold">{errorMsg}</div>}
      {successMsg && <div className="p-4 bg-emerald-50 text-emerald-800 rounded-xl text-sm font-semibold">{successMsg}</div>}

      <form onSubmit={e => handleSubmit(e, false)} className="space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Bid Title *</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Quotation Amount *</label>
            <input
              type="number"
              required
              value={formData.financialQuotation.amount}
              onChange={e => setFormData({
                ...formData,
                financialQuotation: { ...formData.financialQuotation, amount: e.target.value }
              })}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-4">
          <button type="submit" className="px-6 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-semibold text-sm flex items-center space-x-2">
            <Save className="w-4 h-4" />
            <span>Save Draft</span>
          </button>
          <button type="button" onClick={e => handleSubmit(e, true)} className="px-6 py-2.5 bg-brand-600 text-white rounded-xl font-semibold text-sm flex items-center space-x-2 shadow-sm">
            <Send className="w-4 h-4" />
            <span>Save & Submit</span>
          </button>
        </div>
      </form>
    </div>
  );
}
