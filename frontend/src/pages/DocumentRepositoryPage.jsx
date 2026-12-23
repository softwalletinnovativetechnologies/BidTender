import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { FolderArchive, Upload, Trash2, Eye, Download, AlertTriangle, CheckCircle2, AlertCircle, FileText, Search, Filter, Clock } from 'lucide-react';

export default function DocumentRepositoryPage() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);

  const [form, setForm] = useState({
    name: '',
    description: '',
    category: 'legal',
    fileType: 'application/pdf',
    fileSize: 102400,
    fileUrl: 'https://storage.bidtender.io/docs/sample_compliance.pdf',
    expiryDate: '',
    previousDocumentId: ''
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchDocuments();
  }, [categoryFilter, statusFilter]);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      let url = '/company/documents?';
      if (categoryFilter !== 'all') url += `category=${categoryFilter}&`;
      if (statusFilter !== 'all') url += `status=${statusFilter}&`;
      if (searchQuery) url += `search=${encodeURIComponent(searchQuery)}`;

      const res = await API.get(url);
      setDocuments(res.data);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to fetch documents');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchDocuments();
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    try {
      setErrorMsg('');
      await API.post('/company/documents', form);
      setSuccessMsg('Document uploaded successfully.');
      setShowUploadModal(false);
      setForm({
        name: '',
        description: '',
        category: 'legal',
        fileType: 'application/pdf',
        fileSize: 102400,
        fileUrl: 'https://storage.bidtender.io/docs/sample_compliance.pdf',
        expiryDate: '',
        previousDocumentId: ''
      });
      fetchDocuments();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to upload document');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;
    try {
      await API.delete(`/company/documents/${id}`);
      setSuccessMsg('Document deleted successfully.');
      fetchDocuments();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete document');
    }
  };

  const handleFileSelectSimulation = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowed = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png'];
    if (!allowed.includes(file.type)) {
      setErrorMsg('Invalid file format. Allowed: PDF, DOC, DOCX, JPG, PNG');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('File size exceeds 10MB limit');
      return;
    }

    setForm({
      ...form,
      name: file.name.split('.').slice(0, -1).join('.') || file.name,
      fileType: file.type,
      fileSize: file.size,
      fileUrl: URL.createObjectURL(file)
    });
    setErrorMsg('');
  };

  const checkExpiryStatus = (expiryDate) => {
    if (!expiryDate) return { status: 'valid', label: 'No Expiry', color: 'bg-slate-100 text-slate-700' };
    const now = new Date();
    const exp = new Date(expiryDate);
    const diffDays = Math.ceil((exp - now) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { status: 'expired', label: 'Expired', color: 'bg-rose-100 text-rose-800 border-rose-200' };
    } else if (diffDays <= 30) {
      return { status: 'expiring_soon', label: `Expiring in ${diffDays}d`, color: 'bg-amber-100 text-amber-800 border-amber-200' };
    }
    return { status: 'valid', label: 'Valid', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
  };

  const expiredCount = documents.filter(d => checkExpiryStatus(d.expiryDate).status === 'expired').length;
  const expiringSoonCount = documents.filter(d => checkExpiryStatus(d.expiryDate).status === 'expiring_soon').length;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
            <FolderArchive className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Document Repository & Compliance</h1>
            <p className="text-sm text-slate-500">Secure storage for legal certificates, financials, proposals, and compliance documents.</p>
          </div>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-semibold flex items-center space-x-2 shadow-sm transition-colors"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Document</span>
        </button>
      </div>

      {(expiredCount > 0 || expiringSoonCount > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {expiredCount > 0 && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center space-x-3 text-rose-800">
              <AlertTriangle className="w-6 h-6 text-rose-600 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-sm">Expired Documents Detected ({expiredCount})</h4>
                <p className="text-xs text-rose-600 mt-0.5">Please upload updated versions to maintain bid eligibility compliance.</p>
              </div>
            </div>
          )}
          {expiringSoonCount > 0 && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center space-x-3 text-amber-800">
              <Clock className="w-6 h-6 text-amber-600 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-sm">Documents Expiring Soon ({expiringSoonCount})</h4>
                <p className="text-xs text-amber-600 mt-0.5">Review and renew certifications expiring within the next 30 days.</p>
              </div>
            </div>
          )}
        </div>
      )}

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

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
        <form onSubmit={handleSearch} className="relative flex-1 w-full md:max-w-md">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search documents by name or keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </form>

        <div className="flex items-center space-x-3 w-full md:w-auto overflow-x-auto">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="all">All Categories</option>
              <option value="company_profile">Company Profile</option>
              <option value="legal">Legal</option>
              <option value="financial">Financial</option>
              <option value="technical">Technical</option>
              <option value="proposal">Proposal</option>
              <option value="compliance">Compliance</option>
              <option value="other">Other</option>
            </select>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="all">All Expiry Status</option>
            <option value="valid">Valid</option>
            <option value="expiring_soon">Expiring Soon (30d)</option>
            <option value="expired">Expired</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
          </div>
        ) : documents.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <FileText className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-lg font-semibold text-slate-700">No documents found</h3>
            <p className="text-sm text-slate-500">Upload corporate documents, compliance files, and tax records to begin.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="p-4">Document Name</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Version</th>
                  <th className="p-4">File Type</th>
                  <th className="p-4">Expiry Status</th>
                  <th className="p-4">Uploaded By</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {documents.map((doc) => {
                  const expiry = checkExpiryStatus(doc.expiryDate);
                  return (
                    <tr key={doc._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="p-4">
                        <div className="font-semibold text-slate-900">{doc.name}</div>
                        {doc.description && <div className="text-xs text-slate-500 truncate max-w-xs">{doc.description}</div>}
                      </td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-semibold uppercase">
                          {doc.category ? doc.category.replace('_', ' ') : 'other'}
                        </span>
                      </td>
                      <td className="p-4 font-mono text-xs font-bold text-slate-600">v{doc.version || 1}</td>
                      <td className="p-4 font-mono text-xs text-slate-500 uppercase">{doc.fileType ? doc.fileType.split('/')[1] || doc.fileType : 'PDF'}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${expiry.color}`}>
                          {expiry.label}
                        </span>
                      </td>
                      <td className="p-4 text-slate-600 text-xs">{doc.uploadedBy?.name || 'System User'}</td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => setPreviewDoc(doc)}
                          title="Preview Document"
                          className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-lg transition-colors inline-flex"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <a
                          href={doc.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          title="Download Document"
                          className="p-1.5 hover:bg-slate-100 text-brand-600 rounded-lg transition-colors inline-flex"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                        <button
                          onClick={() => handleDelete(doc._id)}
                          title="Delete Document"
                          className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg transition-colors inline-flex"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showUploadModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-slate-900">Upload Document to Repository</h2>
            <form onSubmit={handleFileUpload} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Select File (PDF, DOC, DOCX, JPG, PNG)</label>
                <input
                  type="file"
                  onChange={handleFileSelectSimulation}
                  accept=".pdf,.doc,.docx,.jpg,.png"
                  className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Document Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  placeholder="e.g. ISO 9001 Certificate 2026"
                  className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="company_profile">Company Profile</option>
                    <option value="legal">Legal</option>
                    <option value="financial">Financial</option>
                    <option value="technical">Technical</option>
                    <option value="proposal">Proposal</option>
                    <option value="compliance">Compliance</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Expiry Date (Optional)</label>
                  <input
                    type="date"
                    value={form.expiryDate}
                    onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Upload New Version For (Optional)</label>
                <select
                  value={form.previousDocumentId}
                  onChange={(e) => setForm({ ...form, previousDocumentId: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="">-- Brand New Document (v1) --</option>
                  {documents.map(d => (
                    <option key={d._id} value={d._id}>{d.name} (Current v{d.version || 1})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Description & Notes</label>
                <textarea
                  rows="3"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Provide context or summary..."
                  className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 border rounded-xl text-sm text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-semibold shadow-sm"
                >
                  Upload File
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {previewDoc && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900">{previewDoc.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">Category: {previewDoc.category} | Version: v{previewDoc.version || 1}</p>
              </div>
              <button
                onClick={() => setPreviewDoc(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg px-2"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-100 border border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center space-y-4 min-h-[300px]">
              <FileText className="w-16 h-16 text-brand-600" />
              <div className="text-center">
                <h4 className="font-semibold text-slate-800">{previewDoc.name}</h4>
                <p className="text-xs text-slate-500 mt-1">File Type: {previewDoc.fileType} | Size: {Math.round((previewDoc.fileSize || 0) / 1024)} KB</p>
                {previewDoc.description && <p className="text-sm text-slate-600 mt-3 max-w-md">{previewDoc.description}</p>}
              </div>
              <a
                href={previewDoc.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-semibold shadow-sm flex items-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>Download / View Full File</span>
              </a>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setPreviewDoc(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-sm font-semibold"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
