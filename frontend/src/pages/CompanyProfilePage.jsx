import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { Building2, Save, CheckCircle2, AlertCircle, Clock, ShieldCheck, Mail, Phone, Globe, MapPin, FileText } from 'lucide-react';

export default function CompanyProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await API.get('/company/profile');
      setProfile(res.data);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to fetch company profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setProfile(prev => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value }
      }));
    } else {
      setProfile(prev => ({ ...prev, [name]: value }));
    }
  };

  const validateForm = () => {
    if (!profile.legalName || !profile.legalName.trim()) {
      setErrorMsg('Legal Company Name is required.');
      return false;
    }
    if (!profile.registrationNumber || !profile.registrationNumber.trim()) {
      setErrorMsg('Registration Number is required.');
      return false;
    }
    if (!profile.contactEmail || !profile.contactEmail.trim()) {
      setErrorMsg('Contact Email is required.');
      return false;
    }
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/;
    if (!emailRegex.test(profile.contactEmail)) {
      setErrorMsg('Please enter a valid contact email address.');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSaving(true);
      setErrorMsg('');
      setSuccessMsg('');
      const res = await API.put('/company/profile', profile);
      setProfile(res.data);
      setSuccessMsg('Company profile and legal details updated successfully.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update company profile');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center space-x-3">
            <Building2 className="w-8 h-8 text-brand-600" />
            <span>Company Profile & Legal Details</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">Manage corporate registrations, tax identifiers, headquarter address, and official representatives.</p>
        </div>
        {profile?.updatedAt && (
          <div className="flex items-center space-x-2 text-xs text-slate-500 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm self-start md:self-auto">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>Last Updated: {new Date(profile.updatedAt).toLocaleString()}</span>
          </div>
        )}
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center space-x-3 shadow-sm transition-all animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span className="text-sm font-semibold">{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl flex items-center space-x-3 shadow-sm transition-all animate-fadeIn">
          <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
          <span className="text-sm font-semibold">{errorMsg}</span>
        </div>
      )}

      {profile && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden divide-y divide-slate-100">
          <div className="p-6 md:p-8 space-y-6">
            <div className="flex items-center space-x-3 pb-2 border-b border-slate-100">
              <ShieldCheck className="w-5 h-5 text-brand-600" />
              <h2 className="text-lg font-semibold text-slate-900">Legal & Corporate Identity</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Legal Company Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="legalName"
                  value={profile.legalName || ''}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Acme Corporation Inc."
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Trading / Brand Name
                </label>
                <input
                  type="text"
                  name="tradingName"
                  value={profile.tradingName || ''}
                  onChange={handleChange}
                  placeholder="e.g. Acme Global"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Registration Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="registrationNumber"
                  value={profile.registrationNumber || ''}
                  onChange={handleChange}
                  required
                  placeholder="e.g. REG-98765432"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Tax ID / GST Number
                </label>
                <input
                  type="text"
                  name="taxId"
                  value={profile.taxId || ''}
                  onChange={handleChange}
                  placeholder="e.g. TAX-US-12345678"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Year of Establishment
                </label>
                <input
                  type="number"
                  name="foundedYear"
                  value={profile.foundedYear || ''}
                  onChange={handleChange}
                  min="1800"
                  max={new Date().getFullYear()}
                  placeholder="e.g. 2012"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Employee Count Range
                </label>
                <select
                  name="employeeCount"
                  value={profile.employeeCount || '11-50'}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent bg-white transition-all"
                >
                  <option value="1-10">1-10 employees</option>
                  <option value="11-50">11-50 employees</option>
                  <option value="51-200">51-200 employees</option>
                  <option value="201-500">201-500 employees</option>
                  <option value="500+">500+ employees</option>
                </select>
              </div>
            </div>
          </div>

          <div className="p-6 md:p-8 space-y-6">
            <div className="flex items-center space-x-3 pb-2 border-b border-slate-100">
              <MapPin className="w-5 h-5 text-brand-600" />
              <h2 className="text-lg font-semibold text-slate-900">Contact & Address Details</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2 flex items-center space-x-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>Contact Email <span className="text-rose-500">*</span></span>
                </label>
                <input
                  type="email"
                  name="contactEmail"
                  value={profile.contactEmail || ''}
                  onChange={handleChange}
                  required
                  placeholder="contact@acmepartner.com"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2 flex items-center space-x-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>Contact Phone</span>
                </label>
                <input
                  type="text"
                  name="contactPhone"
                  value={profile.contactPhone || ''}
                  onChange={handleChange}
                  placeholder="+1 (555) 019-2834"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2 flex items-center space-x-1.5">
                  <Globe className="w-3.5 h-3.5 text-slate-400" />
                  <span>Website URL</span>
                </label>
                <input
                  type="text"
                  name="website"
                  value={profile.website || ''}
                  onChange={handleChange}
                  placeholder="https://www.acmepartner.com"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">Street Address</label>
                <input
                  type="text"
                  name="address.street"
                  value={profile.address?.street || ''}
                  onChange={handleChange}
                  placeholder="100 Enterprise Way, Suite 400"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">City</label>
                <input
                  type="text"
                  name="address.city"
                  value={profile.address?.city || ''}
                  onChange={handleChange}
                  placeholder="San Francisco"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">State / Province</label>
                <input
                  type="text"
                  name="address.state"
                  value={profile.address?.state || ''}
                  onChange={handleChange}
                  placeholder="California"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">Postal Code</label>
                <input
                  type="text"
                  name="address.postalCode"
                  value={profile.address?.postalCode || ''}
                  onChange={handleChange}
                  placeholder="94107"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                />
              </div>
            </div>
          </div>

          <div className="p-6 md:p-8 space-y-4">
            <div className="flex items-center space-x-3 pb-2 border-b border-slate-100">
              <FileText className="w-5 h-5 text-brand-600" />
              <h2 className="text-lg font-semibold text-slate-900">Company Overview & Description</h2>
            </div>
            <textarea
              name="description"
              rows="4"
              value={profile.description || ''}
              onChange={handleChange}
              placeholder="Provide a comprehensive summary of your corporate capabilities, core competencies, and industry expertise..."
              className="w-full px-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
            ></textarea>
          </div>

          <div className="p-6 md:p-8 bg-slate-50 flex items-center justify-between">
            <p className="text-xs text-slate-500">Fields marked with <span className="text-rose-500 font-bold">*</span> are required.</p>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-semibold text-sm shadow-sm flex items-center space-x-2 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving Changes...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
