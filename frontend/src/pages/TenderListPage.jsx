import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { FileText, Plus, Search, Filter, Trash2, Edit3, Eye, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function TenderListPage() {
  const [tenders, setTenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchTenders();
  }, [page, statusFilter, categoryFilter]);

  const fetchTenders = async () => {
    try {
      setLoading(true);
      let url = `/tenders?page=${page}&limit=10`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (statusFilter) url += `&status=${statusFilter}`;
      if (categoryFilter) url += `&category=${categoryFilter}`;

      const res = await API.get(url);
      setTenders(res.data);
      setPagination(res.pagination || { total: res.data.length, pages: 1 });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to fetch tenders');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchTenders();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete/archive this tender?')) return;
    try {
      await API.delete(`/tenders/${id}`);
      setSuccessMsg('Tender deleted successfully.');
      fetchTenders();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete tender');
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
            <FileText className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Tender Discovery & Listing</h1>
            <p className="text-sm text-slate-500">Search, filter, review, and manage all organization tenders and RFPs.</p>
          </div>
        </div>
        <Link
          to="/app/tenders/new"
          className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-semibold flex items-center space-x-2 shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Create Tender</span>
        </Link>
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

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 w-full md:max-w-md">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title, reference number, agency..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </form>

        <div className="flex items-center space-x-3 w-full md:w-auto">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Published">Published</option>
              <option value="Under Review">Under Review</option>
              <option value="Applied">Applied</option>
              <option value="Won">Won</option>
              <option value="Lost">Lost</option>
              <option value="Cancelled">Cancelled</option>
              <option value="Expired">Expired</option>
            </select>
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">All Categories</option>
            <option value="General">General</option>
            <option value="IT & Cloud">IT & Cloud</option>
            <option value="Infrastructure">Infrastructure</option>
            <option value="Consulting">Consulting</option>
            <option value="Healthcare">Healthcare</option>
          </select>
        </div>
      </div>

      {/* Tender Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
          </div>
        ) : tenders.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <FileText className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-lg font-semibold text-slate-700">No tenders found</h3>
            <p className="text-sm text-slate-500">Try adjusting your search or create a new tender.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="p-4">Tender Title & Ref</th>
                  <th className="p-4">Issuing Authority</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Estimated Value</th>
                  <th className="p-4">Submission Deadline</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {tenders.map((tender) => (
                  <tr key={tender._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-4">
                      <div className="font-semibold text-slate-900">{tender.title}</div>
                      <div className="text-xs text-slate-500 font-mono">{tender.tenderNumber}</div>
                    </td>
                    <td className="p-4 text-slate-700 text-xs">{tender.issuingAgency}</td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-semibold">
                        {tender.category || 'General'}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-xs font-bold text-slate-700">
                      ${(tender.estimatedValue?.amount || tender.estimatedValue || 0).toLocaleString()}
                    </td>
                    <td className="p-4 text-xs text-slate-600">
                      {new Date(tender.submissionDeadline).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        tender.status === 'Won' ? 'bg-emerald-100 text-emerald-800' :
                        tender.status === 'Published' ? 'bg-blue-100 text-blue-800' :
                        tender.status === 'Under Review' ? 'bg-amber-100 text-amber-800' :
                        tender.status === 'Applied' ? 'bg-indigo-100 text-indigo-800' :
                        tender.status === 'Lost' ? 'bg-rose-100 text-rose-800' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {tender.status || 'Draft'}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <Link
                        to={`/app/tenders/${tender._id}`}
                        title="View Details"
                        className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-lg transition-colors inline-flex"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <Link
                        to={`/app/tenders/${tender._id}/edit`}
                        title="Edit Tender"
                        className="p-1.5 hover:bg-slate-100 text-brand-600 rounded-lg transition-colors inline-flex"
                      >
                        <Edit3 className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(tender._id)}
                        title="Delete Tender"
                        className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg transition-colors inline-flex"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="p-4 border-t border-slate-200 flex items-center justify-between bg-slate-50 text-sm">
            <span className="text-slate-600">Page {page} of {pagination.pages}</span>
            <div className="space-x-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="px-3 py-1.5 border rounded-lg bg-white disabled:opacity-50 text-slate-700"
              >
                Previous
              </button>
              <button
                disabled={page >= pagination.pages}
                onClick={() => setPage(page + 1)}
                className="px-3 py-1.5 border rounded-lg bg-white disabled:opacity-50 text-slate-700"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
