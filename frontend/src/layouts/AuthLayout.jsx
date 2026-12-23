import React from 'react';
import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-6">
        <div className="inline-flex bg-brand-600 text-white p-3 rounded-xl font-bold text-2xl mb-2">BT</div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight">BidTender</h2>
        <p className="text-sm text-slate-400 mt-1">AI-Powered Bidding & Proposal Platform</p>
      </div>
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-slate-800">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
