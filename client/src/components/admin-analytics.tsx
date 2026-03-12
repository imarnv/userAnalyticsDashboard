'use client';

import { useState, useEffect } from 'react';
import { Filter, Download, Calendar } from 'lucide-react';
import { fetchRevenueTrend, fetchUserAnalytics } from '@/lib/api';
import { AdminCharts } from './admin-charts';

const METRICS = [
  { label: 'Asset Appreciation', value: '$128.4k', trend: '+14%' },
  { label: 'New Signups (24h)', value: '0', trend: '+8%' },
  { label: 'Infrastructure Load', value: '42%', trend: '-2%' },
  { label: 'Active Channels', value: '8', trend: 'Stable' },
];

export function AdminAnalytics() {
  const [revenueTrendData, setRevenueTrendData] = useState<Array<{ name: string; revenue: number }>>([]);
  const [userGrowth, setUserGrowth] = useState('0');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [revenueResponse, userAnalyticsResponse] = await Promise.all([
          fetchRevenueTrend(),
          fetchUserAnalytics(),
        ]);
        setRevenueTrendData(revenueResponse.map((item) => ({ name: item.month, revenue: item.revenue })));
        const latest = userAnalyticsResponse?.daily_stats?.at(-1);
        setUserGrowth(latest?.registrations?.toString() || '0');
      } catch {
        // Error handled by api.ts retry logic; UI shows stale data
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return <div className="h-96 flex items-center justify-center text-neutral-400 font-bold uppercase tracking-widest text-xs">Calibrating Streams...</div>;
  }

  const metrics = METRICS.map((m) => (m.label === 'New Signups (24h)' ? { ...m, value: userGrowth } : m));

  return (
    <div className="space-y-8">
      {/* Filter Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-indigo-500" />
          <span className="text-xs font-black text-neutral-900 uppercase tracking-widest">Analytical Scope</span>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-neutral-200 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-neutral-50 transition-all text-neutral-600 shadow-sm">
            <Calendar className="w-3 h-3" />
            Last 30 Cycles
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200">
            <Download className="w-3 h-3" />
            Export Intelligence
          </button>
        </div>
      </div>

      {/* Metric Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {metrics.map((m, idx) => (
          <div key={idx} className="glass-card p-6 bg-white border-neutral-100 shadow-sm">
            <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1">{m.label}</p>
            <div className="flex items-end justify-between">
              <h4 className="text-2xl font-black text-neutral-900 tracking-tight">{m.value}</h4>
              <span className={`text-[10px] font-black ${m.trend.startsWith('+') ? 'text-emerald-600' : 'text-rose-600'}`}>
                {m.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      <AdminCharts revenueTrendData={revenueTrendData} />
    </div>
  );
}