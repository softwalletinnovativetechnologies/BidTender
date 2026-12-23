import React from 'react';
import { FileText, Briefcase, CheckSquare, BarChart3, TrendingUp, Users } from 'lucide-react';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
        <p className="text-sm text-slate-500">Welcome back! Here is your organization's tender and bid performance summary.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active Tenders</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">24</h3>
            <span className="text-xs text-emerald-600 font-semibold mt-1 inline-block">+12% this month</span>
          </div>
          <div className="p-3 bg-brand-50 text-brand-600 rounded-xl">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active Bids in Progress</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">8</h3>
            <span className="text-xs text-brand-600 font-semibold mt-1 inline-block">3 pending review</span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <Briefcase className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Pending Tasks</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">14</h3>
            <span className="text-xs text-amber-600 font-semibold mt-1 inline-block">4 due today</span>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <CheckSquare className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Win Rate</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">68.5%</h3>
            <span className="text-xs text-emerald-600 font-semibold mt-1 inline-block">+4.2% vs last quarter</span>
          </div>
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Recent Activity / Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-lg text-slate-900 mb-4">Active Bid Pipeline</h3>
          <div className="space-y-3">
            {[
              { title: 'Cloud Infrastructure Upgrade RFP', client: 'Department of Technology', stage: 'Drafting', value: '$450,000', deadline: 'In 5 days' },
              { title: 'Cybersecurity Audit & Penetration Testing', client: 'National Health Services', stage: 'Review', value: '$280,000', deadline: 'In 2 days' },
              { title: 'Enterprise ERP Migration Support', client: 'State Logistics Bureau', stage: 'Submitted', value: '$1,200,000', deadline: 'Awaiting Award' },
            ].map((bid, idx) => (
              <div key={idx} className="p-4 rounded-lg border border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">{bid.title}</h4>
                  <p className="text-xs text-slate-500">{bid.client} &bull; Deadline: {bid.deadline}</p>
                </div>
                <div className="text-right">
                  <span className="font-bold text-slate-900 text-sm">{bid.value}</span>
                  <div className="mt-1">
                    <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-brand-50 text-brand-700">
                      {bid.stage}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-lg text-slate-900 mb-4">AI Recommendations</h3>
            <div className="p-4 bg-brand-50/60 rounded-xl border border-brand-100 space-y-2">
              <span className="text-xs font-bold text-brand-700 uppercase tracking-wider">Top Match</span>
              <h4 className="font-semibold text-slate-900 text-sm">Smart City IoT Sensor Deployment</h4>
              <p className="text-xs text-slate-600">Match Score: <strong className="text-emerald-600">94%</strong> based on your IoT certifications and past municipal experience.</p>
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <span className="text-xs text-slate-400">BidTender Platform Shell &bull; Foundation v1.0</span>
          </div>
        </div>
      </div>
    </div>
  );
}
