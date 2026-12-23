import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col">
      <header className="px-6 lg:px-12 h-20 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="bg-brand-600 text-white p-2 rounded-lg font-bold text-lg">BT</div>
          <span className="font-bold text-xl tracking-wide">BidTender</span>
        </div>
        <div className="flex items-center space-x-4">
          <Link to="/auth/login" className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">
            Sign In
          </Link>
          <Link to="/auth/register" className="px-4 py-2 text-sm font-medium bg-brand-600 hover:bg-brand-500 text-white rounded-lg transition-colors">
            Get Started
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 max-w-4xl mx-auto py-20">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-900/50 border border-brand-700 text-brand-300 text-xs font-semibold mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Next-Generation AI Bidding & RFP Platform</span>
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6">
          Win More Tenders with <span className="text-brand-500">AI Precision</span>
        </h1>
        <p className="text-lg sm:text-xl text-slate-400 mb-10 max-w-2xl">
          Automate eligibility checks, streamline proposal writing, and manage bid pipelines collaboratively across your enterprise.
        </p>
        <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
          <Link
            to="/auth/register"
            className="w-full sm:w-auto px-8 py-3.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl shadow-lg flex items-center justify-center space-x-2 transition-all"
          >
            <span>Start Free Trial</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/app/dashboard"
            className="w-full sm:w-auto px-8 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl border border-slate-700 flex items-center justify-center transition-all"
          >
            <span>View Dashboard Shell</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 text-left w-full">
          <div className="p-6 bg-slate-800/50 border border-slate-800 rounded-xl">
            <Sparkles className="w-8 h-8 text-brand-500 mb-4" />
            <h3 className="font-bold text-lg mb-2">AI Go/No-Go Analysis</h3>
            <p className="text-sm text-slate-400">Instantly evaluate RFP criteria against company qualifications with generative intelligence.</p>
          </div>
          <div className="p-6 bg-slate-800/50 border border-slate-800 rounded-xl">
            <TrendingUp className="w-8 h-8 text-emerald-400 mb-4" />
            <h3 className="font-bold text-lg mb-2">Bid Pipeline Kanban</h3>
            <p className="text-sm text-slate-400">Track proposal stages from initial discovery through executive approval and contract award.</p>
          </div>
          <div className="p-6 bg-slate-800/50 border border-slate-800 rounded-xl">
            <ShieldCheck className="w-8 h-8 text-purple-400 mb-4" />
            <h3 className="font-bold text-lg mb-2">Strict Tenant Isolation</h3>
            <p className="text-sm text-slate-400">Enterprise-grade multi-tenancy with RBAC and complete audit logging.</p>
          </div>
        </div>
      </main>

      <footer className="py-6 border-t border-slate-800 text-center text-xs text-slate-500">
        &copy; 2026 BidTender (BidPilot). All rights reserved.
      </footer>
    </div>
  );
}
