'use client';

import {
  XAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area,
} from 'recharts';
import { LogIn, UserPlus, Key, Info } from 'lucide-react';
import { ChartTooltip } from './ui/chart-tooltip';
import { CHART_HEIGHT } from '@/hooks/useUserAnalytics';
import type { LoginsChartPoint } from '@/hooks/useUserAnalytics';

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

interface AnalyticsChartsProps {
  loginsData: LoginsChartPoint[];
  registrationsData: LoginsChartPoint[];
  passwordChangesData: LoginsChartPoint[];
}

export function AnalyticsCharts({ loginsData, registrationsData, passwordChangesData }: AnalyticsChartsProps) {
  return (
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
                <Tooltip content={<ChartTooltip />} />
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
                <Tooltip content={<ChartTooltip />} />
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
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="count" name="Sec-Hits" stroke="#f59e0b" strokeWidth={3} fill="url(#gSecL)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
