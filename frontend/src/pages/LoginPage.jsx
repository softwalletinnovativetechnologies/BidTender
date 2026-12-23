import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    // Placeholder login flow for foundation demo
    localStorage.setItem('bidtender_token', 'demo_jwt_token_12345');
    localStorage.setItem('bidtender_org_id', 'demo_org_id_12345');
    navigate('/app/dashboard');
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div>
        <h3 className="text-xl font-bold text-slate-900 text-center mb-6">Sign in to your account</h3>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Work Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@enterprise.com"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>

      <div>
        <button
          type="submit"
          className="w-full py-2.5 px-4 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-lg text-sm transition-colors shadow-sm"
        >
          Sign In
        </button>
      </div>

      <div className="text-center text-xs text-slate-500">
        Don't have an account?{' '}
        <a href="/auth/register" className="text-brand-600 font-medium hover:underline">
          Register
        </a>
      </div>
    </form>
  );
}
