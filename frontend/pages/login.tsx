import React, { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { ShieldAlert, Lock, Mail, ArrowRight, CheckCircle2, PhoneCall, AlertCircle } from 'lucide-react';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('manager@terrainguard.org');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const backend = process.env.NEXT_PUBLIC_BACKEND || 'http://localhost:8000';
    try {
      const res = await fetch(`${backend}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      if (res.ok && data.token) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('terrainguard_token', data.token);
          localStorage.setItem('terrainguard_user', JSON.stringify(data.user));
        }
        router.push('/manager');
      } else {
        setError(data.detail || 'Invalid credentials. Please verify your email and password.');
      }
    } catch (err) {
      // Local fallback for offline / mock testing
      if (email === 'manager@terrainguard.org' && password === 'admin123') {
        if (typeof window !== 'undefined') {
          localStorage.setItem('terrainguard_token', 'mock-manager-token-2026');
          localStorage.setItem('terrainguard_user', JSON.stringify({
            name: 'General Manager Alex Rivera',
            email: 'manager@terrainguard.org',
            is_manager: true
          }));
        }
        router.push('/manager');
      } else {
        setError('Network error. Please ensure backend is running.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-red-500 selection:text-white">
      <Head>
        <title>General Manager Login – TerrainGuard Emergency Platform</title>
      </Head>

      {/* Emergency Top Banner */}
      <div className="bg-red-600 text-white px-4 py-2 text-center text-xs font-semibold">
        <span>CENTRAL EMERGENCY DESK:</span>{' '}
        <a href="tel:18008377246" className="font-bold underline">+1-800-TERRAIN (837-7246) / 112</a>
      </div>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6">
          
          {/* Brand Header */}
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 to-amber-500 flex items-center justify-center text-white mx-auto shadow-lg shadow-red-500/20">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-black text-white">General Manager Portal</h1>
            <p className="text-xs text-slate-400 font-medium">
              Authorized Emergency Commander Access & Citizen Response Grid
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-950/80 border border-red-700 text-red-300 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                Commander Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-white text-sm focus:outline-none focus:border-red-500"
                  placeholder="manager@terrainguard.org"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-300 mb-1">
                Security Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-white text-sm focus:outline-none focus:border-red-500"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-red-600 hover:bg-red-500 text-white font-extrabold rounded-xl shadow-lg flex items-center justify-center gap-2 transition-transform active:scale-98"
            >
              <span>{loading ? 'Authenticating...' : 'Access Command Panel'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Demo Auto-Fill Box */}
          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4 text-xs space-y-2">
            <div className="flex items-center justify-between text-slate-400 font-semibold">
              <span>Demo Commander Credentials:</span>
              <button
                type="button"
                onClick={() => {
                  setEmail('manager@terrainguard.org');
                  setPassword('admin123');
                }}
                className="text-red-400 hover:underline font-bold"
              >
                Auto-fill
              </button>
            </div>
            <div className="font-mono text-slate-300 bg-slate-900/80 p-2 rounded-lg text-[11px] space-y-0.5">
              <div>Email: <strong>manager@terrainguard.org</strong></div>
              <div>Pass: <strong>admin123</strong></div>
            </div>
          </div>

          <div className="text-center pt-2">
            <Link href="/" className="text-xs text-slate-400 hover:text-white underline">
              ← Return to Live Weather Dashboard
            </Link>
          </div>

        </div>
      </main>

      <footer className="py-4 text-center text-xs text-slate-500">
        TerrainGuard Central Security Subsystem • 2026
      </footer>
    </div>
  );
}
