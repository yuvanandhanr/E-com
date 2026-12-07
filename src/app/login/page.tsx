'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, Mail, ArrowRight, ShieldCheck, UserCheck, Sparkles } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '/catalog';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Invalid credentials');
      }

      const dest = data.user.role === 'ADMIN' ? '/admin' : redirectTarget;
      router.push(dest);
      router.refresh();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Login failed';
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: demoEmail, password: demoPass }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      const dest = data.user.role === 'ADMIN' ? '/admin' : redirectTarget;
      router.push(dest);
      router.refresh();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Demo login failed';
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="mx-auto flex min-h-[80vh] max-w-md items-center justify-center px-4 py-12 relative z-10 transition-all duration-300"
    >
      <div className="w-full space-y-6">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 text-white font-black text-2xl shadow-glow">
            N
          </div>
          <h2 className="mt-4 text-2xl font-black tracking-tight text-white">Welcome to Nexus</h2>
          <p className="mt-1 text-xs text-slate-400">
            Sign in to track orders, access trade-in valuations, and fast checkout.
          </p>
        </div>

        {/* Demo Fast Login Bar */}
        <div className="rounded-2xl border border-indigo-500/30 bg-indigo-950/40 p-4 space-y-2.5 backdrop-blur-md">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-300 uppercase tracking-wider">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            <span>Instant Demo Access</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleDemoLogin('john@example.com', 'customer123')}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-indigo-500/30 bg-slate-900/80 py-2 text-xs font-bold text-indigo-300 shadow-sm hover:bg-indigo-900/40 hover:border-indigo-400 transition-all"
            >
              <UserCheck className="h-3.5 w-3.5 text-indigo-400" /> Customer
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('admin@nexusgadgets.com', 'admin123')}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-cyan-500/30 bg-slate-900/80 py-2 text-xs font-bold text-cyan-300 shadow-sm hover:bg-cyan-900/40 hover:border-cyan-400 transition-all"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" /> Admin
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl backdrop-blur-xl space-y-5">
          {errorMsg && (
            <div className="rounded-xl bg-rose-950/50 border border-rose-500/40 p-3 text-xs text-rose-300 font-medium">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-300">Password</label>
                <a href="#" className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300">Forgot?</a>
              </div>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
                <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 py-3 text-xs font-bold text-white shadow-glow hover:brightness-110 active:scale-95 transition-all disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="pt-2 text-center text-xs text-slate-400">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="font-bold text-cyan-400 hover:underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-center py-20 text-slate-400">Loading auth...</div>}>
      <LoginForm />
    </Suspense>
  );
}
