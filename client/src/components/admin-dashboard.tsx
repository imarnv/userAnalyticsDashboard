'use client';

import { useState, useEffect } from 'react';
import {
  Users,
  UserCheck,
  Activity,
  DollarSign,
  ShoppingCart,
  RefreshCw,
  Shield,
  UserCog,
  Clock,
  ArrowUpRight,
  TrendingUp,
  History,
  AlertCircle
} from 'lucide-react';

export function AdminDashboard() {
  const [metrics, setMetrics] = useState({
    totalUsers: '12,482',
    activeUsers: '3,842',
    conversionRate: '4.2%',
    revenue: '$42,390',
  });

  const recentActivity = [
    { id: 1, user: 'John Doe', action: 'New Registration', time: '2 mins ago', type: 'registration' },
    { id: 2, user: 'Sarah Smith', action: 'Plan Upgrade', time: '15 mins ago', type: 'upgrade' },
    { id: 3, user: 'Mike Ross', action: 'Password Change', time: '1 hour ago', type: 'security' },
    { id: 4, user: 'Emma Wilson', action: 'User Login', time: '2 hours ago', type: 'login' },
  ];

  const systemUpdates = [
    { id: 1, title: 'Security Patch v2.4', status: 'Deployed', date: 'Oct 12' },
    { id: 2, title: 'Database Optimization', status: 'In Progress', date: 'Oct 11' },
    { id: 3, title: 'New Analytics Engine', status: 'Planned', date: 'Oct 15' },
  ];

  return (
    <div className="space-y-8">
      {/* ─── Top Level Stats ─── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Entities', value: metrics.totalUsers, icon: Users, trend: '+12%', color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-100' },
          { label: 'Live Sessions', value: metrics.activeUsers, icon: Activity, trend: '+5.4%', color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100' },
          { label: 'Flow Velocity', value: metrics.conversionRate, icon: TrendingUp, trend: '+2.1%', color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100' },
          { label: 'Asset Value', value: metrics.revenue, icon: DollarSign, trend: '+8.2%', color: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-100' },
        ].map((stat, idx) => (
          <div key={idx} className="glass-card p-6 group transition-all hover:scale-[1.02] cursor-default bg-white border-neutral-100 shadow-sm hover:shadow-md">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-2 rounded-lg ${stat.bg} ${stat.border}`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${stat.trend.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                {stat.trend}
              </span>
            </div>
            <div>
              <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-2xl font-black text-neutral-900 tracking-tight mt-1">{stat.value}</h3>
            </div>
            <div className="mt-4 h-1 w-full bg-neutral-50 rounded-full overflow-hidden">
              <div className={`h-full ${stat.color.replace('text', 'bg')} opacity-20`} style={{ width: '60%' }} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* ─── Recent Signals Table ─── */}
        <div className="lg:col-span-2 glass-card overflow-hidden bg-white border-neutral-100 shadow-sm">
          <div className="p-6 border-b border-neutral-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-indigo-500" />
              <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-widest">Inbound Signals</h3>
            </div>
            <button className="text-[10px] font-black text-indigo-500 uppercase tracking-widest hover:underline transition-all">Export Log</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-neutral-50/50 border-b border-neutral-50">
                  <th className="px-6 py-4 text-[10px] font-bold text-neutral-400 uppercase tracking-widest">User Entity</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Protocol</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Latency</th>
                  <th className="px-6 py-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {recentActivity.map((log) => (
                  <tr key={log.id} className="group hover:bg-neutral-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-500 font-bold text-xs border border-neutral-200">
                          {log.user[0]}
                        </div>
                        <span className="text-sm font-bold text-neutral-900">{log.user}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-semibold text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded uppercase tracking-tighter">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-neutral-400">{log.time}</td>
                    <td className="px-6 py-4 text-right">
                      <ArrowUpRight className="w-4 h-4 text-neutral-200 group-hover:text-indigo-500 transition-colors cursor-pointer inline-block" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ─── System Architecture Updates ─── */}
        <div className="glass-card p-6 bg-white border-neutral-100 shadow-sm flex flex-col">
          <div className="flex items-center gap-2 mb-8">
            <Shield className="w-4 h-4 text-indigo-500" />
            <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-widest">Core Engine Pulse</h3>
          </div>
          <div className="space-y-6 flex-1">
            {systemUpdates.map((update) => (
              <div key={update.id} className="relative pl-6 before:absolute before:left-0 before:top-1.5 before:w-2 before:h-2 before:bg-indigo-500 before:rounded-full before:border-2 before:border-white after:absolute after:left-[3px] after:top-4 after:bottom-[-20px] after:w-[2px] after:bg-neutral-100 last:after:hidden group">
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">{update.date}</span>
                  <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase ${update.status === 'Deployed' ? 'bg-emerald-50 text-emerald-600' :
                    update.status === 'In Progress' ? 'bg-amber-50 text-amber-600' : 'bg-neutral-100 text-neutral-500'
                    }`}>
                    {update.status}
                  </span>
                </div>
                <p className="text-sm font-bold text-neutral-800 tracking-tight group-hover:text-indigo-600 transition-colors">{update.title}</p>
              </div>
            ))}
          </div>
          <button className="w-full mt-8 py-3 rounded-xl bg-neutral-900 text-white text-[10px] font-black uppercase tracking-widest hover:bg-neutral-800 transition-all flex items-center justify-center gap-2">
            <RefreshCw className="w-3 h-3" />
            Synchronize Core
          </button>
        </div>
      </div>
    </div>
  );
}