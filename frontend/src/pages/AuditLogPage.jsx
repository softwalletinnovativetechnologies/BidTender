import React, { useState, useEffect } from 'react';
import { ShieldAlert, Clock, User, Globe, FileText } from 'lucide-react';
import api from '../services/api';

export default function AuditLogPage() {
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState('');

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/v1/audit-logs');
      if (res.data.success) {
        setLogs(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch audit logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAuditLogs(); }, []);

  if (loading && logs.length === 0) return <div className="p-8 text-center text-slate-500">Loading audit logs...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-950 tracking-tight">Security & Audit Logs</h1>
        <p className="text-sm text-slate-500 mt-1">Comprehensive audit trail capturing user actions, timestamps, and IP addresses.</p>
      </div>

      {error && <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200"><h3 className="text-lg font-bold text-slate-900">Tenant Audit Trail</h3></div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="px-6 py-3">Timestamp</th>
                <th className="px-6 py-3">User</th>
                <th className="px-6 py-3">Action</th>
                <th className="px-6 py-3">Module</th>
                <th className="px-6 py-3">Details</th>
                <th className="px-6 py-3">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {logs.map((log) => (
                <tr key={log._id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-slate-600 whitespace-nowrap"><Clock className="w-3.5 h-3.5 inline mr-1 text-slate-400" />{new Date(log.createdAt).toLocaleString()}</td>
                  <td className="px-6 py-4 font-medium text-slate-900">{log.user?.name || 'System / N/A'} <span className="text-xs text-slate-400 block">{log.user?.email}</span></td>
                  <td className="px-6 py-4"><span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 uppercase">{log.action}</span></td>
                  <td className="px-6 py-4 text-slate-700 uppercase text-xs">{log.module}</td>
                  <td className="px-6 py-4 text-slate-600">{log.details || 'N/A'}</td>
                  <td className="px-6 py-4 text-slate-500 font-mono text-xs">{log.ipAddress || '127.0.0.1'}</td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-400">No audit logs recorded yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}