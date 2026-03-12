'use client';

import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from './ui/select';
import { ErrorBoundary } from './ErrorBoundary';
import { AnalyticsCharts } from './analytics-charts';
import { ActivityTable } from './activity-table';
import { useUserAnalytics } from '@/hooks/useUserAnalytics';
import type { UserAnalyticsFilters } from '@/types/api';
import { Filter, AlertCircle } from 'lucide-react';

// ─── Filter config ───────────────────────────────────────────────────────────

const FILTER_DEFS = [
  { id: 'dateRange', label: 'Timeline Cluster', options: [['last7days', 'Last 7 Cycles'], ['last30days', 'Last 30 Cycles'], ['last90days', 'Last 90 Cycles']] },
  { id: 'country', label: 'Geo-Cluster', options: [['all', 'Global Scope'], ['us', 'North America'], ['uk', 'United Kingdom'], ['ca', 'Canada'], ['in', 'India']] },
  { id: 'city', label: 'Locality Node', options: [['all', 'All Regions'], ['nyc', 'New York'], ['sf', 'San Francisco'], ['la', 'Los Angeles']] },
  { id: 'userType', label: 'Entity Persona', options: [['all', 'All Classes'], ['guest', 'Level 0 (Guest)'], ['registered', 'Level 1 (Verified)']] },
  { id: 'authProvider', label: 'Protocol Path', options: [['all', 'Any Protocol'], ['email', 'Standard Email'], ['google', 'Google OAuth']] },
] as const;

// ─── Content ─────────────────────────────────────────────────────────────────

function UserAnalyticsContent() {
  const {
    loginsData, registrationsData, passwordChangesData,
    activityPage, totalActivityRows, page, setPage,
    filters, setFilters, loading, error, retry,
  } = useUserAnalytics();

  if (error) {
    return (
      <div className="glass-card p-12 text-center max-w-lg mx-auto bg-white border-neutral-100 shadow-xl">
        <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-rose-100">
          <AlertCircle className="w-8 h-8 text-rose-500" />
        </div>
        <h2 className="text-xl font-black text-neutral-900 mb-2 uppercase tracking-tight">Signal Analysis Failed</h2>
        <p className="text-neutral-500 text-sm mb-8 font-medium">{error}</p>
        <button onClick={retry} className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-black uppercase text-[10px] tracking-widest transition-all shadow-lg shadow-indigo-100">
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
          {FILTER_DEFS.map((f) => (
            <div key={f.id} className="space-y-2">
              <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">{f.label}</label>
              <Select value={filters[f.id as keyof UserAnalyticsFilters]} onValueChange={(v) => setFilters({ [f.id]: v })}>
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
          <AnalyticsCharts loginsData={loginsData} registrationsData={registrationsData} passwordChangesData={passwordChangesData} />
          <ActivityTable activityPage={activityPage} totalActivityRows={totalActivityRows} page={page} setPage={setPage} />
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
