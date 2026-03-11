'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { fetchUser } from '@/lib/api';
import { LoadingSpinner } from './ui/loading-spinner';
import { User, Mail, Shield, Calendar, Fingerprint, Info, LogOut } from 'lucide-react';
import { Badge } from './ui/badge';

interface UserData {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  auth_provider: string;
  password_changed_at: string;
  isDemo?: boolean;
}

export function ProfileDashboard() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const fetchProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        const profile = await fetchUser();
        if (!cancelled) setUserData({ ...profile, isDemo: profile.isDemo ?? false });
      } catch (err: any) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchProfile();
    return () => { cancelled = true; };
  }, [retryCount]);

  if (error) {
    return (
      <div className="glass-card p-12 text-center max-w-lg mx-auto bg-white border-neutral-100 shadow-xl">
        <h2 className="text-xl font-black text-rose-600 mb-2 uppercase tracking-tight">Identity Synchronization Failed</h2>
        <p className="text-neutral-500 text-sm mb-8 font-medium">{error}</p>
        <button
          onClick={() => setRetryCount(c => c + 1)}
          className="px-10 py-4 bg-neutral-900 border border-neutral-800 text-white rounded-2xl hover:bg-black transition-all uppercase text-[10px] font-black tracking-[0.2em]"
        >
          Re-Initialize Connection
        </button>
      </div>
    );
  }

  if (loading) {
    return <div className="h-[400px] flex items-center justify-center font-black text-[10px] tracking-widest text-neutral-400 animate-pulse uppercase">Syncing Cloud Identity...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* ─── Profile Header ─── */}
      <div className="glass-card p-10 bg-gradient-to-br from-indigo-50/50 to-white relative overflow-hidden border-neutral-100 shadow-sm transition-all hover:shadow-md">
        <div className="relative z-10 flex items-center gap-10">
          <div className="w-28 h-28 rounded-[2.5rem] bg-indigo-600 flex items-center justify-center group overflow-hidden shadow-2xl shadow-indigo-200">
            <User className="w-14 h-14 text-white transition-transform group-hover:scale-110 duration-500" />
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <h2 className="text-4xl font-black text-neutral-900 tracking-tighter uppercase font-outline-2">
                {userData?.first_name} {userData?.last_name}
              </h2>
              {userData?.isDemo && (
                <Badge className="bg-amber-100 text-amber-600 border-amber-200 font-black uppercase text-[9px] tracking-[0.2em] px-3 py-1">
                  Sandboxed
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-3 text-neutral-400">
              <div className="p-1.5 rounded-lg bg-indigo-50 border border-indigo-100">
                <Mail className="w-4 h-4 text-indigo-500" />
              </div>
              <span className="text-sm font-black text-neutral-500 tracking-tight">{userData?.email}</span>
            </div>
          </div>
        </div>
        <div className="absolute -right-16 -top-16 w-80 h-80 bg-indigo-100/50 rounded-full blur-3xl opacity-30" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* ─── Identity Data ─── */}
        <div className="glass-card p-8 space-y-8 bg-white border-neutral-100 shadow-sm">
          <div className="flex items-center gap-3">
            <Shield className="w-4 h-4 text-emerald-500" />
            <h3 className="text-[10px] font-black text-neutral-900 uppercase tracking-[0.3em]">Access Architecture</h3>
          </div>
          <div className="grid grid-cols-1 gap-6">
            {[
              { icon: Fingerprint, label: "Entity UID", value: userData?.user_id },
              { icon: Shield, label: "Protocol Method", value: userData?.auth_provider?.toUpperCase() },
              { icon: Calendar, label: "Encryption Rotation", value: userData?.password_changed_at || 'Persistence Default' },
            ].map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-5 rounded-2xl bg-neutral-50/50 border border-neutral-100 group hover:bg-white hover:shadow-lg transition-all cursor-default lg:scale-100 hover:scale-[1.01]">
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center border border-neutral-100 shadow-sm group-hover:border-indigo-100 transition-colors">
                    <item.icon className="w-6 h-6 text-neutral-300 group-hover:text-indigo-500 transition-colors" />
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-neutral-400 uppercase tracking-widest mb-1">{item.label}</p>
                    <p className="text-sm font-black text-neutral-900 tracking-tight uppercase">{item.value}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ─── Security Status ─── */}
        <div className="glass-card p-8 bg-white border-neutral-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-10">
              <Info className="w-4 h-4 text-indigo-500" />
              <h3 className="text-[10px] font-black text-neutral-900 uppercase tracking-[0.3em]">Operational Context</h3>
            </div>
            <div className="p-8 rounded-[2rem] bg-indigo-600 text-white space-y-6 relative overflow-hidden group">
              <div className="relative z-10 space-y-4">
                <p className="text-xs font-black leading-relaxed uppercase tracking-[0.1em] text-indigo-100">
                  This identity is anchored to the {userData?.isDemo ? 'Global Sandbox' : 'Mainstream Production'} cluster.
                  Any structural modification requires multi-factor biometric verification.
                </p>
                <div className="pt-4 border-t border-white/10">
                  <p className="text-[9px] font-black text-indigo-200/60 leading-relaxed uppercase tracking-widest">
                    Last synchronized via gateway-sigma-4 at 12ms latency.
                  </p>
                </div>
              </div>
              <Shield className="absolute -right-6 -bottom-6 w-32 h-32 opacity-10 rotate-12 group-hover:rotate-0 transition-transform duration-700" />
            </div>
          </div>

          <button className="w-full mt-10 py-5 rounded-2xl bg-neutral-50 border border-neutral-100 flex items-center justify-center gap-4 group hover:bg-rose-50 hover:border-rose-200 transition-all font-outline-1 shadow-sm">
            <LogOut className="w-4 h-4 text-rose-500 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-black text-rose-600 uppercase tracking-[0.3em]">Terminate Access Stream</span>
          </button>
        </div>
      </div>
    </div>
  );
}