import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { Award, Plus, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';

export default function QualificationsPage() {
  const [qualifications, setQualifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', category: 'certification', issuer: '', issueDate: '', expiryDate: '', credentialId: '' });
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => { fetchQualifications(); }, []);

  const fetchQualifications = async () => {
    try {
      setLoading(true);
      const res = await API.get('/company/qualifications');
      setQualifications(res.data);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to fetch qualifications');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setErrorMsg('');
      await API.post('/company/qualifications', form);
      setSuccessMsg('Qualification added successfully.');
      setShowModal(false);
      setForm({ title: '', category: 'certification', issuer: '', issueDate: '', expiryDate: '', credentialId: '' });
      fetchQualifications();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to create qualification');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this qualification?')) return;
    try {
      await API.delete(`/company/qualifications/${id}`);
      setSuccessMsg('Qualification deleted successfully.');
      fetchQualifications();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete qualification');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Award className="w-8 h-8 text-amber-500" />
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Company Qualifications & Certifications</h1>
            <p className="text-sm text-slate-500">Track accreditations, ISO certifications, licenses, and past performance.</p>
          </div>
        </div>
        <button onClick={() => setShowModal(true)} className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-semibold flex items-center space-x-2">
          <Plus className="w-4 h-4" />
          <span>Add Qualification</span>
        </button>
      </div>

      {successMsg && <div className="p-4 bg-emerald-50 text-emerald-700 rounded-xl flex items-center space-x-2"><CheckCircle2 className="w-5 h-5"/><span>{successMsg}</span></div>}
      {errorMsg && <div className="p-4 bg-rose-50 text-rose-700 rounded-xl flex items-center space-x-2"><AlertCircle className="w-5 h-5"/><span>{errorMsg}</span></div>}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading qualifications...</div>
        ) : qualifications.length === 0 ? (
          <div className="p-12 text-center text-slate-500">No qualifications recorded yet. Click "Add Qualification" to begin.</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                <th className="p-4">Title</th>
                <th className="p-4">Category</th>
                <th className="p-4">Issuer</th>
                <th className="p-4">Credential ID</th>
                <th className="p-4">Expiry Date</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {qualifications.map(q => (
                <tr key={q._id} className="hover:bg-slate-50/50">
                  <td className="p-4 font-medium text-slate-800">{q.title}</td>
                  <td className="p-4"><span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-semibold uppercase">{q.category}</span></td>
                  <td className="p-4 text-slate-600">{q.issuer}</td>
                  <td className="p-4 text-slate-600 font-mono text-xs">{q.credentialId || 'N/A'}</td>
                  <td className="p-4 text-slate-600">{q.expiryDate ? new Date(q.expiryDate).toLocaleDateString() : 'Never'}</td>
                  <td className="p-4 text-right">
                    <button onClick={() => handleDelete(q._id)} className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg"><Trash2 className="w-4 h-4"/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-6 shadow-xl">
            <h2 className="text-xl font-bold text-slate-900">Add Company Qualification</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Title *</label>
                <input type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="e.g. ISO 9001:2015" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Category *</label>
                  <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-sm bg-white">
                    <option value="certification">Certification</option>
                    <option value="license">License</option>
                    <option value="accreditation">Accreditation</option>
                    <option value="award">Award</option>
                    <option value="past_performance">Past Performance</option>
                    <option value="compliance">Compliance</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Issuer *</label>
                  <input type="text" value={form.issuer} onChange={e => setForm({...form, issuer: e.target.value})} required className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="e.g. BSI" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Issue Date</label>
                  <input type="date" value={form.issueDate} onChange={e => setForm({...form, issueDate: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Expiry Date</label>
                  <input type="date" value={form.expiryDate} onChange={e => setForm({...form, expiryDate: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Credential ID</label>
                <input type="text" value={form.credentialId} onChange={e => setForm({...form, credentialId: e.target.value})} className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="e.g. ISO-999-ABC" />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg text-sm text-slate-600 hover:bg-slate-50">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-semibold hover:bg-brand-700">Save Qualification</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
