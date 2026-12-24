import React from 'react';
import { Outlet } from 'react-router-dom';
import { ShieldCheck, Lock, CheckCircle2, Globe, Cpu } from 'lucide-react';

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col lg:flex-row font-sans antialiased selection:bg-[#2563EB] selection:text-white">
      {/* LEFT PANEL — BRANDING & COHESIVE PROCUREMENT INTELLIGENCE VISUALIZATION */}
      <div className="hidden lg:flex lg:w-[55%] bg-[#0B132B] text-white flex-col justify-between p-16 relative overflow-hidden border-r border-[#1E293B]">
        {/* Architectural lighting background gradients */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-bl from-[#2563EB]/15 via-[#06B6D4]/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-[#1E3A8A]/20 to-transparent rounded-full blur-3xl pointer-events-none" />

        {/* Top Header / Brand */}
        <div className="relative z-10 flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#2563EB] to-[#06B6D4] text-white flex items-center justify-center font-extrabold text-lg shadow-md shadow-blue-500/20 ring-1 ring-white/10">
            BT
          </div>
          <span className="font-bold text-white text-lg tracking-tight">BidTender</span>
        </div>

        {/* Center Editorial Headline & Single Cohesive Procurement Visual */}
        <div className="relative z-10 my-auto max-w-lg space-y-10 py-6">
          <div className="space-y-4">
            <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight leading-[1.12] text-white">
              Win high-value enterprise tenders with AI precision.
            </h1>
            <p className="text-slate-400 text-base xl:text-lg leading-relaxed font-normal">
              Automate eligibility checks, streamline proposal writing, and collaborate seamlessly across your organization's bid lifecycle.
            </p>
          </div>

          {/* Cohesive Procurement Intelligence Illustration Card */}
          <div className="p-6 rounded-2xl bg-[#111C38] border border-slate-800 shadow-2xl space-y-5 relative">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-[#2563EB]/20 text-[#38BDF8] flex items-center justify-center">
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white leading-tight">AI Go/No-Go Engine</h3>
                  <p className="text-xs text-slate-400">RFP Analysis & Matchscoring v4.2</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full text-xs font-semibold border border-emerald-500/20 flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Verified Match</span>
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Compliance Confidence</span>
                <span className="text-white font-bold">98.4%</span>
              </div>
              <div className="w-full bg-slate-800/80 h-2 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-[#2563EB] to-[#06B6D4] h-full w-[98.4%]" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
                <span className="text-[11px] text-slate-400 font-medium block">Extracted Requirements</span>
                <p className="text-sm font-bold text-white">42 / 42 Met</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
                <span className="text-[11px] text-slate-400 font-medium block">Pipeline Velocity</span>
                <p className="text-sm font-bold text-[#38BDF8]">3.4x Faster</p>
              </div>
            </div>
          </div>

          {/* Three Concise Enterprise Trust Indicators */}
          <div className="grid grid-cols-3 gap-6 pt-4 border-t border-slate-800/80">
            <div className="flex items-center space-x-2.5">
              <ShieldCheck className="w-4 h-4 text-[#38BDF8] shrink-0" />
              <span className="text-xs font-medium text-slate-300">Strict Tenant Isolation</span>
            </div>
            <div className="flex items-center space-x-2.5">
              <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-xs font-medium text-slate-300">Enterprise Security</span>
            </div>
            <div className="flex items-center space-x-2.5">
              <Globe className="w-4 h-4 text-indigo-400 shrink-0" />
              <span className="text-xs font-medium text-slate-300">Multi-Org Workspace</span>
            </div>
          </div>
        </div>

        {/* Minimal Footer */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-500 pt-6">
          <span>&copy; 2026 BidTender. All rights reserved.</span>
          <span className="font-mono">v10.4 Enterprise</span>
        </div>
      </div>

      {/* RIGHT PANEL — LOGIN (45%) */}
      <div className="flex-1 lg:w-[45%] flex flex-col justify-center items-center p-6 sm:p-12 bg-white">
        <div className="w-full max-w-[400px] space-y-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

