'use client';

import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, AreaChart, Area,
} from 'recharts';
import { ChartLine, PieChart as PieIcon, Layers, Info } from 'lucide-react';
import { ChartTooltip } from './ui/chart-tooltip';

const SIGNUP_SOURCES = [
  { name: 'Direct', value: 400 },
  { name: 'Search', value: 300 },
  { name: 'Organic', value: 300 },
  { name: 'Referral', value: 200 },
];

interface AdminChartsProps {
  revenueTrendData: Array<{ name: string; revenue: number }>;
}

export function AdminCharts({ revenueTrendData }: AdminChartsProps) {
  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Valuation Trend */}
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
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="revenue" name="Valuation" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Channel Distribution */}
        <div className="glass-card p-8 bg-white border-neutral-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-emerald-500" />
              <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-widest">Acquisition Matrix</h3>
            </div>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SIGNUP_SOURCES}>
                <CartesianGrid vertical={false} stroke="#f1f5f9" strokeDasharray="3 3" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: 'transparent' }} content={<ChartTooltip />} />
                <Bar dataKey="value" name="Volume" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Architecture Status Row */}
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
    </>
  );
}
