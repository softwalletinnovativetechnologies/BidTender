import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import API from '../services/api';
import { ArrowLeft, CheckCircle2, AlertCircle, Save } from 'lucide-react';

export default function TenderFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [form, setForm] = useState({
    title: '',
    tenderNumber: '',
    description: '',
    issuingAgency: '',
    category: 'IT & Cloud',
    location: '',
    estimatedValue: 100000,
    emd: 5000,
    tenderFee: 150,
    submissionDeadline: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    openingDate: new Date(Date.now() + 31 * 86400000).toISOString().split('T')[0],
    status: 'Published'
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (isEditing) {
      fetchTender();
    }
  }, [id]);

  const fetchTender = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/tenders/${id}`);
      const t = res.data;
      setForm({
        title: t.title || '',
        tenderNumber: t.tenderNumber || '',
        description: t.description || '',
        issuingAgency: t.issuingAgency || '',
        category: t.category || 'General',
        location: t.location || '',
        estimatedValue: t.estimatedValue?.amount || t.estimatedValue || 0,
        emd: t.emd?.amount || t.emd || 0,
        tenderFee: t.tenderFee?.amount || t.tenderFee || 0,
        submissionDeadline: t.submissionDeadline ? t.submissionDeadline.split('T')[0] : '',
        openingDate: t.openingDate ? t.openingDate.split('T')[0] : '',
        status: t.status || 'Published'
      });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to fetch tender details');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setErrorMsg('');
      setLoading(true);

      const payload = {
        ...form,
        estimatedValue: { amount: parseFloat(form.estimatedValue) || 0, currency: 'USD' },
        emd: { amount: parseFloat(form.emd) || 0, currency: 'USD' },
        tenderFee: { amount: parseFloat(form.tenderFee) || 0, currency: 'USD' }
      };

      if (isEditing) {
        await API.put(`/tenders/${id}`, payload);
        setSuccessMsg('Tender updated successfully!');
      } else {
        const res = await API.post('/tenders', payload);
        setSuccessMsg('Tender created successfully!');
        setTimeout(() => {
          navigate(`/app/tenders/${res.data._id}`);
        }, 1500);
        return;
      }

      setTimeout(() => {
        navigate('/app/tenders/list');
      }, 1500);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save tender');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Link to="/app/tenders/list" className="p-2 hover:bg-slate-100 rounded-xl text-slate-600 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{isEditing ? 'Edit Tender / RFP' : 'Create New Tender'}</h1>
            <p className="text-sm text-slate-500">Provide complete specifications, financial requirements, and submission deadlines.</p>
          </div>
        </div>
      </div>
    </div>
  );

      setLoading(true);

      const payload = {
        ...form,
        estimatedValue: { amount: parseFloat(form.estimatedValue) || 0, currency: 'USD' },
        emd: { amount: parseFloat(form.emd) || 0, currency: 'USD' },
        tenderFee: { amount: parseFloat(form.tenderFee) || 0, currency: 'USD' }
      };

      if (isEditing) {
        await API.put(`/tenders/${id}`, payload);
        setSuccessMsg('Tender updated successfully!');
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Link to="/app/tenders/list" className="p-2 hover:bg-slate-100 rounded-xl text-slate-600 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{isEditing ? 'Edit Tender / RFP' : 'Create New Tender'}</h1>
            <p className="text-sm text-slate-500">Provide complete specifications, financial requirements, and submission deadlines.</p>
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl flex items-center space-x-3">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-medium">{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-medium">{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Tender Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Enterprise Cloud Migration & Infrastructure RFP"
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Tender / Reference Number *</label>
            <input
              type="text"
              required
              value={form.tenderNumber}
              onChange={(e) => setForm({ ...form, tenderNumber: e.target.value })}
              placeholder="e.g. RFP-2026-9901"
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Issuing Authority / Agency *</label>
            <input
              type="text"
              required
              value={form.issuingAgency}
              onChange={(e) => setForm({ ...form, issuingAgency: e.target.value })}
              placeholder="e.g. Department of Public Works"
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>
      </form>
    </div>
  );
}

      } else {
        const res = await API.post('/tenders', payload);
        setSuccessMsg('Tender created successfully!');
        setTimeout(() => {
          navigate(`/app/tenders/${res.data._id}`);
        }, 1500);
        return;
      }

      setTimeout(() => {
        navigate('/app/tenders/list');
      }, 1500);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save tender');
    } finally {
      setLoading(false);
    }
  };
