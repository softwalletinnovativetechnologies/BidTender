import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Sparkles, TrendingUp, Cpu, Globe, Lock } from 'lucide-react';
import HomeChatbot from '../components/HomeChatbot';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0B1215] text-[#F1F5F9] flex flex-col font-sans antialiased selection:bg-[#14B8A6] selection:text-white relative overflow-hidden">
      {/* Architectural lighting background gradients matching AuthLayout / LoginPage */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-bl from-[#14B8A6]/15 via-[#5EEAD4]/10 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-[#115E59]/20 to-transparent rounded-full blur-3xl pointer-events-none" />

      <header className="px-6 lg:px-12 h-20 flex items-center justify-between border-b border-[#26383D] relative z-10">
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#14B8A6] to-[#5EEAD4] text-[#0B1215] flex items-center justify-center font-extrabold text-lg shadow-md shadow-teal-900/30 ring-1 ring-white/10">
            BP
          </div>
          <span className="font-bold text-white text-lg tracking-tight">BidPilot</span>
        </div>
        <div className="flex items-center space-x-4">
          <Link to="/auth/login" className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">
            Sign In
          </Link>
          <Link to="/auth/register" className="px-4 py-2.5 text-sm font-semibold bg-[#14B8A6] hover:bg-teal-600 text-[#0B1215] rounded-xl transition-all shadow-md shadow-teal-900/30">
            Get Started
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 max-w-4xl mx-auto py-20 relative z-10">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#162429] border border-[#26383D] text-[#5EEAD4] text-xs font-semibold mb-6 shadow-sm">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Next-Generation AI Bidding & RFP Platform</span>
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6 text-white leading-[1.12]">
          Win More Tenders with <span className="bg-gradient-to-r from-[#14B8A6] to-[#5EEAD4] bg-clip-text text-transparent">AI Precision</span>
        </h1>
        <p className="text-lg sm:text-xl text-slate-400 mb-10 max-w-2xl leading-relaxed">
          Automate eligibility checks, streamline proposal writing, and manage bid pipelines collaboratively across your enterprise.
        </p>
        <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
          <Link
            to="/auth/register"
            className="w-full sm:w-auto px-8 py-3.5 bg-[#14B8A6] hover:bg-teal-600 text-[#0B1215] font-bold rounded-xl shadow-lg shadow-teal-900/30 flex items-center justify-center space-x-2 transition-all"
          >
            <span>Start Free Trial</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/app/dashboard"
            className="w-full sm:w-auto px-8 py-3.5 bg-[#162429] hover:bg-[#1f3137] text-slate-200 font-semibold rounded-xl border border-[#26383D] flex items-center justify-center transition-all shadow-subtle"
          >
            <span>View Dashboard Shell</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-24 text-left w-full">
          <div className="p-6 bg-[#162429] border border-[#26383D] rounded-2xl shadow-xl space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#14B8A6]/20 text-[#5EEAD4] flex items-center justify-center mb-4">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-white">AI Go/No-Go Analysis</h3>
            <p className="text-sm text-slate-400">Instantly evaluate RFP criteria against company qualifications with generative intelligence.</p>
          </div>
          <div className="p-6 bg-[#162429] border border-[#26383D] rounded-2xl shadow-xl space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-white">Bid Pipeline Kanban</h3>
            <p className="text-sm text-slate-400">Track proposal stages from initial discovery through executive approval and contract award.</p>
          </div>
          <div className="p-6 bg-[#162429] border border-[#26383D] rounded-2xl shadow-xl space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-white">Strict Tenant Isolation</h3>
            <p className="text-sm text-slate-400">Enterprise-grade multi-tenancy with RBAC and complete audit logging.</p>
          </div>
        </div>
      </main>

      <footer className="py-6 px-6 lg:px-12 border-t border-[#26383D] text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between relative z-10">
        <span>&copy; 2026 BidTender (BidPilot). All rights reserved.</span>
        <span className="font-mono text-slate-400 mt-2 sm:mt-0">v10.4 Enterprise</span>
      </footer>

      <HomeChatbot />
    </div>
  );
}


