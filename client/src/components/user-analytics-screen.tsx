'use client';

import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from './ui/select';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from './ui/table';
import { Badge } from './ui/badge';
import { LoadingSpinner } from './ui/loading-spinner';
import { ErrorBoundary } from './ErrorBoundary';
import {
  useUserAnalytics, CHART_HEIGHT, PAGE_SIZE,
} from '@/hooks/useUserAnalytics';
import type { UserAnalyticsFilters } from '@/types/api';
import {
  Filter,
  ChevronLeft,
  ChevronRight,
  Activity,
  LogIn,
  UserPlus,
  Key,
  Info,
  AlertCircle
} from 'lucide-react';

// ─── Shared Tooltip ──────────────────────────────────────────────────────────

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/90 backdrop-blur-md border border-neutral-200 p-3 rounded-xl shadow-xl">
        <p className="text-[10px] font-black text-neutral-400 mb-1 uppercase tracking-widest">{label}</p>
        <p className="text-sm font-black text-neutral-900 transition-colors">
          {payload[0].name}: <span className="text-indigo-600 font-black">{payload[0].value.toLocaleString()}</span>
        </p>
      </div>
    );
  }
  return null;
};

// ─── Sub-components ──────────────────────────────────────────────────────────

function EmptyChart({ label }: { label: string }) {
  return (
    <div
      className="flex flex-col items-center justify-center text-neutral-300 gap-2 border border-dashed border-neutral-100 rounded-xl bg-neutral-50/50"
      style={{ height: CHART_HEIGHT }}
    >
      <Info className="w-5 h-5 opacity-20" />
      <span className="text-[10px] font-bold uppercase tracking-tighter">No signals detected</span>
    </div>
  );
}

function Pagination({
  page,
  total,
  onPage,
}: {
  page: number;
  total: number;
  onPage: (p: number) => void;
}) {
  const totalPages = Math.ceil(total / PAGE_SIZE);
  if (totalPages <= 1) return null;
  return (
    <nav className="flex items-center justify-between mt-6 px-2">
      <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
        Showing {((page - 1) * PAGE_SIZE) + 1}-{Math.min(page * PAGE_SIZE, total)} of {total}
      </span>
      <div className="flex gap-1">
        <button
          onClick={() => onPage(Math.max(1, page - 1))}
          disabled={page === 1}
          className="p-2 rounded-lg bg-neutral-50 border border-neutral-200 disabled:opacity-20 hover:bg-neutral-100 transition-colors"
        >
          <ChevronLeft className="w-4 h-4 text-neutral-600" />
        </button>
        <button
          onClick={() => onPage(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          className="p-2 rounded-lg bg-neutral-50 border border-neutral-200 disabled:opacity-20 hover:bg-neutral-100 transition-colors"
        >
          <ChevronRight className="w-4 h-4 text-neutral-600" />
        </button>
      </div>
    </nav>
  );
}

// ─── Content Component ───────────────────────────────────────────────────────

function UserAnalyticsContent() {
  const {
    loginsData,
    registrationsData,
    passwordChangesData,
    activityPage,
    totalActivityRows,
    page,
    setPage,
    filters,
    setFilters,
    loading,
    error,
    retry,
  } = useUserAnalytics();

  if (error) {
    return (
      <div className="glass-card p-12 text-center max-w-lg mx-auto bg-white border-neutral-100 shadow-xl">
        <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-rose-100">
          <AlertCircle className="w-8 h-8 text-rose-500" />
        </div>
        <h2 className="text-xl font-black text-neutral-900 mb-2 uppercase tracking-tight">Signal Analysis Failed</h2>
        <p className="text-neutral-500 text-sm mb-8 font-medium">{error}</p>
        <button
          onClick={retry}
          className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-black uppercase text-[10px] tracking-widest transition-all shadow-lg shadow-indigo-100"
        >
          Initialize Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* ─── Filters ─── */}
      <div className="glass-card p-6 bg-white border-neutral-100 shadow-sm">
        <div className="flex items-center gap-2 mb-6">
          <Filter className="w-4 h-4 text-indigo-500" />
          <h3 className="text-[10px] font-black text-neutral-900 uppercase tracking-[0.2em]">Scope Isolation Filters</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {[
            { id: 'dateRange', label: 'Timeline Cluster', options: [['last7days', 'Last 7 Cycles'], ['last30days', 'Last 30 Cycles'], ['last90days', 'Last 90 Cycles']] },
            { id: 'country', label: 'Geo-Cluster', options: [['all', 'Global Scope'], ['us', 'North America'], ['uk', 'United Kingdom'], ['ca', 'Canada'], ['in', 'India']] },
            { id: 'city', label: 'Locality Node', options: [['all', 'All Regions'], ['nyc', 'New York'], ['sf', 'San Francisco'], ['la', 'Los Angeles']] },
            { id: 'userType', label: 'Entity Persona', options: [['all', 'All Classes'], ['guest', 'Level 0 (Guest)'], ['registered', 'Level 1 (Verified)']] },
            { id: 'authProvider', label: 'Protocol Path', options: [['all', 'Any Protocol'], ['email', 'Standard Email'], ['google', 'Google OAuth']] }
          ].map((f) => (
            <div key={f.id} className="space-y-2">
              <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">{f.label}</label>
              <Select
                value={(filters as any)[f.id]}
                onValueChange={(v) => setFilters({ [f.id]: v })}
              >
                <SelectTrigger className="bg-neutral-50 border-neutral-200 text-neutral-900 text-xs h-10 rounded-xl focus:ring-2 focus:ring-indigo-500/20 transition-all font-bold">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white border-neutral-200 text-neutral-900">
                  {f.options.map(([val, name]) => (
                    <SelectItem key={val} value={val} className="text-xs focus:bg-neutral-50 hover:bg-neutral-50 font-medium">{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-[600px] flex items-center justify-center uppercase font-black text-[10px] tracking-[0.3em] text-neutral-400 animate-pulse">
          Decoding Behavioral Streams...
        </div>
      ) : (
        <>
          {/* ─── Behavioral Distribution Row ─── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Logins Chart */}
            <div className="glass-card p-6 bg-white border-neutral-100 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <LogIn className="w-4 h-4 text-indigo-500" />
                  <h4 className="text-[10px] font-black text-neutral-900 uppercase tracking-widest">Inbound Protocol</h4>
                </div>
              </div>
              {loginsData.length === 0 ? (
                <EmptyChart label="Logins" />
              ) : (
                <div className="h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={loginsData}>
                      <defs>
                        <linearGradient id="gLoginL" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1} />
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} stroke="#f1f5f9" strokeDasharray="3 3" />
                      <XAxis dataKey="date" hide />
                      <Tooltip content={<CustomTooltip />} />
                      <Area type="monotone" dataKey="count" name="Access Hits" stroke="#6366f1" strokeWidth={3} fill="url(#gLoginL)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Registrations Chart */}
            <div className="glass-card p-6 bg-white border-neutral-100 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-emerald-500" />
                  <h4 className="text-[10px] font-black text-neutral-900 uppercase tracking-widest">Expansion Velocity</h4>
                </div>
              </div>
              {registrationsData.length === 0 ? (
                <EmptyChart label="Registrations" />
              ) : (
                <div className="h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={registrationsData}>
                      <defs>
                        <linearGradient id="gRegL" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.1} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} stroke="#f1f5f9" strokeDasharray="3 3" />
                      <XAxis dataKey="date" hide />
                      <Tooltip content={<CustomTooltip />} />
                      <Area type="monotone" dataKey="count" name="New Portals" stroke="#10b981" strokeWidth={3} fill="url(#gRegL)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Security Chart */}
            <div className="glass-card p-6 bg-white border-neutral-100 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <Key className="w-4 h-4 text-amber-500" />
                  <h4 className="text-[10px] font-black text-neutral-900 uppercase tracking-widest">Entitle Rotation</h4>
                </div>
              </div>
              {passwordChangesData.length === 0 ? (
                <EmptyChart label="Security" />
              ) : (
                <div className="h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={passwordChangesData}>
                      <defs>
                        <linearGradient id="gSecL" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.1} />
                          <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} stroke="#f1f5f9" strokeDasharray="3 3" />
                      <XAxis dataKey="date" hide />
                      <Tooltip content={<CustomTooltip />} />
                      <Area type="monotone" dataKey="count" name="Sec-Hits" stroke="#f59e0b" strokeWidth={3} fill="url(#gSecL)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* ─── Activity Ledger ─── */}
          <div className="glass-card overflow-hidden bg-white border-neutral-100 shadow-sm">
            <div className="p-6 border-b border-neutral-50 flex items-center justify-between bg-neutral-50/30">
              <h3 className="text-[10px] font-black text-neutral-900 flex items-center gap-2 uppercase tracking-[0.2em]">
                <Activity className="w-4 h-4 text-indigo-500" />
                Fragmental Activity Stream
              </h3>
            </div>
            {activityPage.length === 0 ? (
              <div className="p-20 text-center text-neutral-400 font-bold text-xs uppercase tracking-widest">Spectral silence detected</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-neutral-100 bg-neutral-50/50">
                      {['Sync Time', 'Interaction Node', 'Load', 'Persona', 'Interface'].map(h => (
                        <th key={h} className="px-6 py-4 text-[10px] font-black text-neutral-400 uppercase tracking-widest">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-50">
                    {activityPage.map((row, index) => (
                      <tr key={index} className="hover:bg-neutral-50/50 transition-colors group">
                        <td className="px-6 py-4 text-xs font-bold text-neutral-400 font-mono">{row.date}</td>
                        <td className="px-6 py-4">
                          <span className="text-sm font-black text-neutral-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{row.event}</span>
                        </td>
                        <td className="px-6 py-4 text-xs font-black text-neutral-500">{row.count}</td>
                        <td className="px-6 py-4">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-tighter ${row.userType === 'Registered'
                            ? 'bg-indigo-50 text-indigo-600 border border-indigo-100'
                            : 'bg-neutral-100 text-neutral-500 border border-neutral-200'
                            }`}>
                            {row.userType}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-[10px] font-bold text-neutral-400 tracking-[0.2em] uppercase">{row.authProvider}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="p-6 bg-neutral-50/30 border-t border-neutral-50">
              <Pagination page={page} total={totalActivityRows} onPage={setPage} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Export ───

export function UserAnalyticsScreen() {
  return (
    <ErrorBoundary>
      <UserAnalyticsContent />
    </ErrorBoundary>
  );
}
