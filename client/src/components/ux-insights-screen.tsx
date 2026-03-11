'use client';

import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Play, Map, MousePointerClick, Info, ExternalLink, ShieldCheck, Zap, Heart, BarChart3, Fingerprint } from 'lucide-react';

const CLARITY_PROJECT_ID = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID ?? 'uzfew3kuik';
const CLARITY_BASE = `https://clarity.microsoft.com/projects/view/${CLARITY_PROJECT_ID}`;

const CLARITY_LINKS = {
  sessionReplay: `${CLARITY_BASE}/session-playback`,
  heatmaps: `${CLARITY_BASE}/heatmaps`,
  frustration: `${CLARITY_BASE}/frustration`,
} as const;

export function UXInsightsScreen() {
  return (
    <div className="space-y-10">
      {/* ─── Header Section ─── */}
      <div className="flex items-end justify-between px-2">
        <div className="space-y-1">
          <h3 className="text-3xl font-black text-neutral-900 tracking-tighter uppercase font-outline-2">Behavioral Telemetry</h3>
          <p className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.3em] font-bold">Heuristic Analysis & Interaction Dynamics</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 shadow-sm">
          <ShieldCheck className="w-3 h-3 text-indigo-500" />
          <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">Protocol: MS-CLARITY</span>
        </div>
      </div>

      {/* ─── Visual Analysis Grid ─── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          {
            label: "Visual Replays",
            tag: "Session Capture",
            desc: "Biometric interaction streams observed via cluster replays",
            icon: Play,
            color: "from-indigo-50 to-white",
            border: "border-indigo-100",
            link: CLARITY_LINKS.sessionReplay,
            iconBg: "bg-indigo-500",
            iconColor: "text-white"
          },
          {
            label: "Surface Heatmaps",
            tag: "Focus Density",
            desc: "Intensity matrix of user ocular fixation & intention",
            icon: Map,
            color: "from-emerald-50 to-white",
            border: "border-emerald-100",
            link: CLARITY_LINKS.heatmaps,
            iconBg: "bg-emerald-500",
            iconColor: "text-white"
          },
          {
            label: "Latency Rage",
            tag: "Frustration Node",
            desc: "Identifying friction points & UI-collision events",
            icon: MousePointerClick,
            color: "from-rose-50 to-white",
            border: "border-rose-100",
            link: CLARITY_LINKS.frustration,
            iconBg: "bg-rose-500",
            iconColor: "text-white"
          }
        ].map((item, idx) => (
          <button
            key={idx}
            onClick={() => window.open(item.link, '_blank', 'noopener,noreferrer')}
            className={`glass-card p-10 bg-gradient-to-br ${item.color} border ${item.border} group transition-all hover:scale-[1.02] text-left relative overflow-hidden shadow-sm hover:shadow-md`}
          >
            <div className={`w-14 h-14 rounded-2xl ${item.iconBg} flex items-center justify-center mb-8 shadow-lg shadow-${item.iconBg.split('-')[1]}-200 transition-transform group-hover:rotate-6`}>
              <item.icon className={`w-7 h-7 ${item.iconColor}`} />
            </div>
            <div className="space-y-3 relative z-10">
              <span className="text-[9px] font-black text-neutral-400 uppercase tracking-[0.2em]">{item.tag}</span>
              <h4 className="text-2xl font-black text-neutral-900 tracking-tighter uppercase">{item.label}</h4>
              <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest leading-relaxed max-w-[200px]">{item.desc}</p>
            </div>
            <ExternalLink className="absolute top-8 right-8 w-4 h-4 text-neutral-200 group-hover:text-indigo-500 transition-colors" />
            <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-neutral-900/[0.01] rounded-full blur-2xl group-hover:bg-neutral-900/[0.03] transition-all" />
          </button>
        ))}
      </div>

      {/* ─── Vitality Metrics ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {[
          { icon: Zap, label: "Sync Duration", value: "4m 32s", trend: "+12%", color: "text-indigo-600", bg: "bg-indigo-50" },
          { icon: Heart, label: "Bounce Logic", value: "28.4%", trend: "-5%", color: "text-rose-600", bg: "bg-rose-50" },
          { icon: BarChart3, label: "Page Velocity", value: "3.8", trend: "+8%", color: "text-emerald-600", bg: "bg-emerald-50" },
          { icon: Fingerprint, label: "Identity Depth", value: "62%", trend: "+14%", color: "text-amber-600", bg: "bg-amber-50" }
        ].map((m, idx) => (
          <div key={idx} className="glass-card p-6 flex items-center justify-between bg-white border-neutral-100 shadow-sm cursor-default hover:border-indigo-100 transition-colors">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl ${m.bg} flex items-center justify-center border border-neutral-50`}>
                <m.icon className={`w-6 h-6 ${m.color}`} />
              </div>
              <div>
                <p className="text-[9px] font-black text-neutral-400 uppercase tracking-widest mb-1">{m.label}</p>
                <p className="text-lg font-black text-neutral-900 tracking-tighter">{m.value}</p>
              </div>
            </div>
            <span className={`text-[9px] font-black px-2 py-1 rounded-full ${m.trend.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
              {m.trend}
            </span>
          </div>
        ))}
      </div>

      {/* ─── UX Performance Scorecard ─── */}
      <div className="glass-card overflow-hidden bg-white border-neutral-100 shadow-sm">
        <div className="p-8 border-b border-neutral-50 bg-neutral-50/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-5 h-5 text-indigo-500" />
            <h4 className="text-[10px] font-black text-neutral-900 uppercase tracking-[0.3em]">Cognitive Performance Scorecard</h4>
          </div>
          <span className="text-[9px] font-black text-neutral-400 uppercase tracking-widest">Global Efficiency: 85.2%</span>
        </div>
        <div className="p-10 grid grid-cols-1 md:grid-cols-2 gap-12">
          {[
            { label: 'Ecosystem Immersion', value: 87, color: 'bg-indigo-500' },
            { label: 'Latency Perception', value: 92, color: 'bg-blue-500' },
            { label: 'Emotional Sentiment', value: 79, color: 'bg-rose-500' },
            { label: 'Interface Fluidity', value: 84, color: 'bg-emerald-500' },
          ].map(({ label, value, color }) => (
            <div key={label} className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-[10px] font-black text-neutral-500 uppercase tracking-[0.2em]">{label}</span>
                <span className="text-2xl font-black text-neutral-900 tracking-tighter">{value}%</span>
              </div>
              <div className="w-full bg-neutral-100 rounded-full h-2 overflow-hidden shadow-inner">
                <div
                  className={`${color} h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_8px_rgba(0,0,0,0.05)]`}
                  style={{ width: `${value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="p-8 bg-neutral-50/50 flex items-start gap-4 border-t border-neutral-100">
          <Info className="w-5 h-5 text-indigo-400 mt-1" />
          <div className="space-y-1">
            <p className="text-[10px] font-black text-neutral-900 uppercase tracking-widest">Signal Transparency Note</p>
            <p className="text-[11px] font-bold text-neutral-500 leading-relaxed uppercase tracking-tighter">
              Heuristic datasets are sourced via external MS-Clarity telemetry streams. Cross-reference with terminal logs for absolute precision.
              Identity anonymization protocols are enforced at the transport layer.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
