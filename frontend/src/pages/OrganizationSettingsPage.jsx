import React, { useState, useEffect } from "react";
import API from "../services/api";
import { 
  Building2, Save, CheckCircle2, AlertCircle, Shield, Users, Globe, Settings, 
  Mail, Phone, MapPin, Hash, Calendar, CreditCard, UserPlus, Clock, Lock, Check, X
} from "lucide-react";

export default function OrganizationSettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");
  const [organization, setOrganization] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("member");
  const [inviting, setInviting] = useState(false);

  useEffect(() => {
    fetchOrganizationData();
  }, []);

  const fetchOrganizationData = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const [orgRes, membersRes] = await Promise.all([
        API.get("/organizations/current"),
        API.get("/organizations/members")
      ]);
      setOrganization(orgRes.data);
      setMembers(membersRes.data || []);
    } catch (err) {
      setErrorMsg(err.message || "Failed to load organization settings");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === "checkbox" ? checked : value;

    if (name.includes(".")) {
      const parts = name.split(".");
      if (parts.length === 2) {
        const [p1, p2] = parts;
        setOrganization(prev => ({
          ...prev,
          [p1]: { ...prev[p1], [p2]: val }
        }));
      } else if (parts.length === 3) {
        const [p1, p2, p3] = parts;
        setOrganization(prev => ({
          ...prev,
          [p1]: {
            ...prev[p1],
            [p2]: {
              ...prev[p1][p2],
              [p3]: val
            }
          }
        }));
      }
    } else {
      setOrganization(prev => ({ ...prev, [name]: val }));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setErrorMsg("");
      setSuccessMsg("");
      const res = await API.put("/organizations/current", organization);
      setOrganization(res.data);
      setSuccessMsg("Organization settings updated successfully.");
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err) {
      setErrorMsg(err.message || "Failed to update organization settings");
    } finally {
      setSaving(false);
    }
  };

  const handleInviteSubmit = async (e) => {
    e.preventDefault();
    if (!inviteEmail) return;
    try {
      setInviting(true);
      setErrorMsg("");
      const res = await API.post("/organizations/members/invite", {
        email: inviteEmail,
        role: inviteRole
      });
      setMembers(prev => [...prev, res.data]);
      setSuccessMsg(`Invitation sent successfully to ${inviteEmail}.`);
      setShowInviteModal(false);
      setInviteEmail("");
      setInviteRole("member");
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err) {
      setErrorMsg(err.message || "Failed to invite member");
    } finally {
      setInviting(false);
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
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center space-x-3">
            <Building2 className="w-8 h-8 text-brand-600" />
            <span>Organization Settings & Tenant Management</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage organization profile, legal identifiers, team members, subscription plan, and security preferences.
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl flex items-center space-x-3 shadow-sm">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-medium">{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center space-x-3 shadow-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-medium">{errorMsg}</span>
        </div>
      )}

      <div className="flex border-b border-slate-200 space-x-8 overflow-x-auto">
        <button onClick={() => setActiveTab("profile")} className={`pb-4 text-sm font-semibold flex items-center space-x-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === "profile" ? "border-brand-600 text-brand-600" : "border-transparent text-slate-500 hover:text-slate-800"}`}>
          <Building2 className="w-4 h-4" /><span>1. Organization Profile</span>
        </button>
        <button onClick={() => setActiveTab("info")} className={`pb-4 text-sm font-semibold flex items-center space-x-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === "info" ? "border-brand-600 text-brand-600" : "border-transparent text-slate-500 hover:text-slate-800"}`}>
          <CreditCard className="w-4 h-4" /><span>2. Subscription & Info</span>
        </button>
        <button onClick={() => setActiveTab("users")} className={`pb-4 text-sm font-semibold flex items-center space-x-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === "users" ? "border-brand-600 text-brand-600" : "border-transparent text-slate-500 hover:text-slate-800"}`}>
          <Users className="w-4 h-4" /><span>3. Team Members ({members.length})</span>
        </button>
        <button onClick={() => setActiveTab("preferences")} className={`pb-4 text-sm font-semibold flex items-center space-x-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === "preferences" ? "border-brand-600 text-brand-600" : "border-transparent text-slate-500 hover:text-slate-800"}`}>
          <Settings className="w-4 h-4" /><span>4. Preferences & Security</span>
        </button>
      </div>

      {organization && (
        <form onSubmit={handleSave} className="space-y-6">
          {activeTab === "profile" && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 space-y-6">
              <h2 className="text-lg font-bold text-slate-900">Organization Profile & Corporate Identity</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Organization Name *</label>
                  <input type="text" name="name" value={organization.name || ""} onChange={handleChange} required className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Organization Logo URL</label>
                  <input type="text" name="logo" value={organization.logo || ""} onChange={handleChange} placeholder="https://example.com/logo.png" className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Company Registration Number</label>
                  <input type="text" name="registrationNumber" value={organization.registrationNumber || ""} onChange={handleChange} placeholder="e.g. U72200KA2026PTC123456" className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">GST / Tax Identification Number</label>
                  <input type="text" name="gstNumber" value={organization.gstNumber || ""} onChange={handleChange} placeholder="e.g. 29AAAAA0000A1Z5" className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Organization Email</label>
                  <input type="email" name="email" value={organization.email || ""} onChange={handleChange} placeholder="contact@company.com" className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Contact Phone Number</label>
                  <input type="text" name="phone" value={organization.phone || ""} onChange={handleChange} placeholder="+1 (555) 019-2834" className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Website URL</label>
                  <input type="text" name="website" value={organization.website || ""} onChange={handleChange} placeholder="https://company.com" className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Industry / Sector</label>
                  <input type="text" name="industry" value={organization.industry || ""} onChange={handleChange} placeholder="e.g. Construction & Infrastructure" className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
                </div>
              </div>

              <div className="pt-6 border-t border-slate-200">
                <h3 className="text-md font-semibold text-slate-800 mb-4">Business Address</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-3">
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Street Address</label>
                    <input type="text" name="address.street" value={organization.address?.street || ""} onChange={handleChange} placeholder="100 Business Parkway, Suite 400" className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">City</label>
                    <input type="text" name="address.city" value={organization.address?.city || ""} onChange={handleChange} placeholder="San Francisco" className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">State / Province</label>
                    <input type="text" name="address.state" value={organization.address?.state || ""} onChange={handleChange} placeholder="California" className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Country</label>
                    <input type="text" name="address.country" value={organization.address?.country || ""} onChange={handleChange} placeholder="United States" className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">PIN / Postal Code</label>
                    <input type="text" name="address.pinCode" value={organization.address?.pinCode || ""} onChange={handleChange} placeholder="94107" className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "info" && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 space-y-6">
              <h2 className="text-lg font-bold text-slate-900">Tenant Account & Subscription Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <div className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Organization ID (Tenant UUID)</div>
                  <div className="font-mono text-sm text-slate-900 bg-white p-3 rounded-xl border border-slate-200 select-all">{organization._id}</div>
                </div>
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <div className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Tenant Slug Identifier</div>
                  <div className="font-mono text-sm text-slate-900 bg-white p-3 rounded-xl border border-slate-200">{organization.slug}</div>
                </div>
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <div className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Account Creation Date</div>
                  <div className="text-sm font-medium text-slate-900 bg-white p-3 rounded-xl border border-slate-200">
                    {organization.createdAt ? new Date(organization.createdAt).toLocaleString() : "N/A"}
                  </div>
                </div>
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <div className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Organization Status</div>
                  <div className="flex items-center space-x-2 bg-white p-3 rounded-xl border border-slate-200">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${organization.subscriptionStatus === "active" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                      {organization.subscriptionStatus?.toUpperCase()}
                    </span>
                    <span className="text-xs text-slate-500">Fully operational</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "users" && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-6 md:p-8 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Organization Members & RBAC</h2>
                  <p className="text-sm text-slate-500 mt-1">View organization team members, roles, and invite new colleagues.</p>
                </div>
                <button type="button" onClick={() => setShowInviteModal(true)} className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold rounded-xl shadow-sm flex items-center space-x-2 transition-colors whitespace-nowrap">
                  <UserPlus className="w-4 h-4" /><span>Invite New Member</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      <th className="py-3 px-6">Member</th>
                      <th className="py-3 px-6">Email</th>
                      <th className="py-3 px-6">Role</th>
                      <th className="py-3 px-6">Status</th>
                      <th className="py-3 px-6">Last Login</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                    {members.map((member) => (
                      <tr key={member._id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-4 px-6 font-medium text-slate-900 flex items-center space-x-3">
                          <div className="w-9 h-9 rounded-full bg-brand-100 text-brand-700 flex items-center font-bold justify-center">
                            {member.user?.name ? member.user.name.charAt(0).toUpperCase() : "U"}
                          </div>
                          <span>{member.user?.name || "Unknown User"}</span>
                        </td>
                        <td className="py-4 px-6 text-slate-600">{member.user?.email || "N/A"}</td>
                        <td className="py-4 px-6">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${member.role === "owner" ? "bg-purple-100 text-purple-800" : member.role === "admin" ? "bg-blue-100 text-blue-800" : "bg-slate-100 text-slate-800"}`}>
                            {member.role}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${member.status === "active" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                            {member.status || "active"}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-slate-500 text-xs">
                          {member.user?.lastLogin ? new Date(member.user.lastLogin).toLocaleString() : "Never"}
                        </td>
                      </tr>
                    ))}
                    {members.length === 0 && (
                      <tr><td colSpan="5" className="text-center py-8 text-slate-400">No members found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "preferences" && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 space-y-6">
              <h2 className="text-lg font-bold text-slate-900">Organization Preferences & Notification Settings</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Default Currency</label>
                  <select name="settings.defaultCurrency" value={organization.settings?.defaultCurrency || "USD"} onChange={handleChange} className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white">
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="INR">INR (₹)</option>
                    <option value="CAD">CAD ($)</option>
                    <option value="AUD">AUD ($)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Time Zone</label>
                  <select name="settings.timeZone" value={organization.settings?.timeZone || "UTC"} onChange={handleChange} className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white">
                    <option value="UTC">UTC (Coordinated Universal Time)</option>
                    <option value="America/New_York">Eastern Time (US & Canada)</option>
                    <option value="America/Chicago">Central Time (US & Canada)</option>
                    <option value="America/Los_Angeles">Pacific Time (US & Canada)</option>
                    <option value="Europe/London">London (GMT)</option>
                    <option value="Asia/Kolkata">New Delhi / Mumbai (IST)</option>
                    <option value="Australia/Sydney">Sydney (AEST)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Date Format</label>
                  <select name="settings.dateFormat" value={organization.settings?.dateFormat || "YYYY-MM-DD"} onChange={handleChange} className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white">
                    <option value="YYYY-MM-DD">YYYY-MM-DD (2026-12-31)</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY (12/31/2026)</option>
                    <option value="DD/MM/YYYY">DD/MM/YYYY (31/12/2026)</option>
                    <option value="DD MMM YYYY">DD MMM YYYY (31 Dec 2026)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 px-6 flex items-center justify-between">
            <span className="text-xs text-slate-500">Only authorized organization administrators can update settings.</span>
            <div className="flex items-center space-x-4">
              <button type="button" onClick={fetchOrganizationData} className="px-5 py-2.5 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl font-semibold text-sm transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-semibold text-sm shadow-sm flex items-center space-x-2 transition-colors disabled:opacity-50">
                <Save className="w-4 h-4" />
                <span>{saving ? "Saving..." : "Save Organization Settings"}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {showInviteModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-6 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                <UserPlus className="w-5 h-5 text-brand-600" /><span>Invite Member to Organization</span>
              </h3>
              <button onClick={() => setShowInviteModal(false)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleInviteSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Email Address *</label>
                <input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="colleague@company.com" required className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Role *</label>
                <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white">
                  <option value="admin">Admin (Full tenant admin rights)</option>
                  <option value="manager">Manager (Manage tenders & bids)</option>
                  <option value="member">Member (Standard team member)</option>
                  <option value="viewer">Viewer (Read-only access)</option>
                </select>
              </div>
              <div className="flex items-center justify-end space-x-3 pt-4">
                <button type="button" onClick={() => setShowInviteModal(false)} className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit" disabled={inviting} className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-semibold shadow-sm disabled:opacity-50">
                  {inviting ? "Sending..." : "Send Invitation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
