'use client';

import { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import {
  Users,
  ArrowUpRight,
  ArrowDownRight,
  Globe,
  Smartphone,
  Monitor,
  ChartLine,
  PieChart as PieIcon,
  Filter,
  Download,
  Calendar,
  Layers,
  Info
} from 'lucide-react';
import { fetchRevenueTrend, fetchUserAnalytics } from '@/lib/api';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/90 backdrop-blur-md border border-neutral-200 p-3 rounded-xl shadow-xl">
        <p className="text-[10px] font-black text-neutral-400 mb-1 uppercase tracking-widest">{label}</p>
        <p className="text-sm font-black text-neutral-900">
          {payload[0].name}: <span className="text-indigo-600">{payload[0].value.toLocaleString()}</span>
        </p>
      </div>
    );
  }
  return null;
};

export function AdminAnalytics() {
  const [revenueTrendData, setRevenueTrendData] = useState([]);
  const [userGrowth, setUserGrowth] = useState('0');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [revenueResponse, userAnalyticsResponse] = await Promise.all([
          fetchRevenueTrend(),
          fetchUserAnalytics()
        ]);

        const revenueData = revenueResponse.map((item: any) => ({
          name: item.month,
          revenue: item.revenue
        }));
        setRevenueTrendData(revenueData as any);

        let registrationCount = '0';
        if (userAnalyticsResponse?.daily_stats) {
          const latestDailyStat = userAnalyticsResponse.daily_stats[userAnalyticsResponse.daily_stats.length - 1];
          registrationCount = latestDailyStat?.registrations?.toString() || '0';
        }

        setUserGrowth(registrationCount);
      } catch (error) {
        console.error('Error fetching analytics:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const signupSourcesData = [
    { name: 'Direct', value: 400 },
    { icon: Globe, name: 'Search', value: 300 },
    { name: 'Organic', value: 300 },
    { name: 'Referral', value: 200 },
  ];

  if (loading) return <div className="h-96 flex items-center justify-center text-neutral-400 font-bold uppercase tracking-widest text-xs">Calibrating Streams...</div>;

  return (
    <div className="space-y-8">
      {/* ─── Filter Row ─── */}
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

      {/* ─── Metric Overview ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {[
          { label: 'Asset Appreciation', value: '$128.4k', trend: '+14%', color: 'text-indigo-600' },
          { label: 'New Signups (24h)', value: userGrowth, trend: '+8%', color: 'text-emerald-600' },
          { label: 'Infrastructure Load', value: '42%', trend: '-2%', color: 'text-amber-600' },
          { label: 'Active Channels', value: '8', trend: 'Stable', color: 'text-rose-600' },
        ].map((m, idx) => (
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* ─── Valuation Trend (Area Chart) ─── */}
        <div className="glass-card p-8 bg-white border-neutral-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <ChartLine className="w-4 h-4 text-indigo-500" />
              <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-widest">Growth Velocity</h3>
            </div>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrendData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#f1f5f9" strokeDasharray="3 3" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" name="Valuation" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ─── Channel Distribution (Bar Chart) ─── */}
        <div className="glass-card p-8 bg-white border-neutral-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-emerald-500" />
              <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-widest">Acquisition Matrix</h3>
            </div>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={signupSourcesData}>
                <CartesianGrid vertical={false} stroke="#f1f5f9" strokeDasharray="3 3" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: 'transparent' }} content={<CustomTooltip />} />
                <Bar dataKey="value" name="Volume" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ─── Architecture Status Row ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card p-6 lg:col-span-2 bg-indigo-600 text-white relative overflow-hidden group">
          <div className="relative z-10 space-y-4">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-200" />
              <span className="text-[10px] font-black uppercase tracking-widest text-indigo-200">Architecture Insight</span>
            </div>
            <h4 className="text-xl font-bold tracking-tight uppercase">Intelligence streams are optimal</h4>
            <p className="text-sm text-indigo-100 max-w-md font-medium">Neural processing nodes are operating with 12ms latency across all global clusters.</p>
            <button className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all backdrop-blur-md border border-white/20">
              System Diagnostic
            </button>
          </div>
          <Layers className="absolute -right-8 -bottom-8 w-48 h-48 opacity-10 rotate-12 group-hover:rotate-0 transition-transform duration-700" />
        </div>

        <div className="glass-card p-6 bg-white border-neutral-100 shadow-sm flex flex-col justify-center gap-4">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-amber-500" />
            <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Anomaly Check</span>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-black text-neutral-900 uppercase">Sync Frequency</p>
            <p className="text-[10px] font-bold text-neutral-400 leading-relaxed tracking-widest">REAL-TIME TELEMETRY ENGAGED</p>
          </div>
          <div className="w-full bg-neutral-100 h-1 rounded-full overflow-hidden">
            <div className="h-full bg-amber-500 w-[85%] animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}