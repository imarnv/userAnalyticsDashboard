'use client';

import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ChevronDown, ArrowDown, Target, Zap, TrendingUp, Info } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchFunnel } from '@/lib/api';
import type { FunnelStep, FunnelData } from '@/types/api';
import { LoadingSpinner } from './ui/loading-spinner';

export function ConversionFunnelScreen() {
  const [funnelData, setFunnelData] = useState<(FunnelData & { funnel: Array<FunnelStep & { color?: string }> }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const loadFunnelData = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchFunnel();
        const funnelWithColors = data.funnel.map((step: FunnelStep, index: number) => ({
          ...step,
          color: getColorForIndex(index)
        }));

        setFunnelData({
          funnel: funnelWithColors,
          overall_conversion: data.overall_conversion
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch funnel data');
      } finally {
        setLoading(false);
      }
    };

    loadFunnelData();
  }, [retryCount]);

  const getColorForIndex = (index: number) => {
    const colors = [
      'from-indigo-100/50 to-indigo-50/30',
      'from-blue-100/50 to-blue-50/30',
      'from-emerald-100/50 to-emerald-50/30',
      'from-amber-100/50 to-amber-50/30',
      'from-rose-100/50 to-rose-50/30'
    ];
    return colors[index % colors.length];
  };

  const getBorderColorForIndex = (index: number) => {
    const colors = [
      'border-indigo-200/50',
      'border-blue-200/50',
      'border-emerald-200/50',
      'border-amber-200/50',
      'border-rose-200/50'
    ];
    return colors[index % colors.length];
  };

  const getTextColorForIndex = (index: number) => {
    const colors = [
      'text-indigo-600',
      'text-blue-600',
      'text-emerald-600',
      'text-amber-600',
      'text-rose-600'
    ];
    return colors[index % colors.length];
  };

  if (loading) return <div className="h-[600px] flex items-center justify-center font-black text-[10px] tracking-widest text-neutral-400 animate-pulse uppercase">Assembling Funnel Architecture...</div>;

  if (error) return (
    <div className="glass-card p-12 text-center max-w-lg mx-auto mt-10 bg-white border-neutral-100">
      <h2 className="text-xl font-black text-neutral-900 mb-2 uppercase tracking-tight">Sync Disruption</h2>
      <p className="text-neutral-500 text-sm mb-6 font-medium">{error}</p>
      <button onClick={() => setRetryCount(c => c + 1)} className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-black uppercase text-[10px] tracking-widest">Re-Initialize</button>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="glass-card p-8 bg-white border-neutral-100 shadow-sm relative overflow-hidden">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h3 className="text-xl font-black text-neutral-900 tracking-tight uppercase">Flow Integrity Matrix</h3>
            <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-[0.2em] mt-1">Journey Efficiency Architecture</p>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest block mb-1">Global Velocity</span>
            <span className="text-4xl font-black text-neutral-900 tracking-tighter">{funnelData?.overall_conversion}%</span>
          </div>
        </div>

        <div className="max-w-3xl mx-auto space-y-6 relative z-10">
          {funnelData?.funnel.map((step, index) => {
            const widthPercentage = 100 - index * 8;
            return (
              <div key={index} className="flex flex-col items-center">
                <div
                  className={`bg-gradient-to-br ${step.color} border ${getBorderColorForIndex(index)} rounded-2xl p-6 transition-all hover:scale-[1.01] cursor-default bg-white relative overflow-hidden group shadow-sm hover:shadow-md`}
                  style={{ width: `${widthPercentage}%` }}
                >
                  <div className="flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-5">
                      <div className={`w-12 h-12 rounded-xl bg-white flex items-center justify-center border ${getBorderColorForIndex(index)} shadow-sm`}>
                        <span className={`text-lg font-black ${getTextColorForIndex(index)}`}>{index + 1}</span>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.15em]">{step.step}</p>
                        <p className="text-3xl font-black text-neutral-900 tracking-tighter mt-0.5">{step.count.toLocaleString()}</p>
                      </div>
                    </div>
                    {step.dropOff > 0 && (
                      <div className="text-right">
                        <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-1">Attrition</p>
                        <div className="flex items-center justify-end gap-1 text-rose-600 transition-transform group-hover:translate-y-0.5">
                          <ArrowDown className="w-4 h-4" />
                          <span className="text-xl font-black">{step.dropOff}%</span>
                        </div>
                      </div>
                    )}
                  </div>
                  {/* Decorative faint background text */}
                  <span className="absolute -right-4 -bottom-4 text-8xl font-black text-neutral-900/[0.02] select-none pointer-events-none group-hover:text-neutral-900/[0.04] transition-colors uppercase">{step.step}</span>
                </div>
                {index < (funnelData?.funnel.length || 0) - 1 && (
                  <div className="h-10 w-[2px] bg-gradient-to-b from-neutral-100 to-transparent my-1" />
                )}
              </div>
            );
          })}
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl -z-10 opacity-30" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card p-8 border-l-4 border-indigo-500 shadow-sm bg-white">
          <div className="flex items-center gap-3 mb-8">
            <Zap className="w-5 h-5 text-indigo-500" />
            <h4 className="text-[10px] font-black text-neutral-900 uppercase tracking-[0.2em]">Cognitive Insights</h4>
          </div>
          <div className="space-y-4">
            {[
              { label: "Prime Attrition Node", text: "75% bounce-back detected at entry layer", color: "text-amber-600", bg: "bg-amber-50" },
              { label: "Throughput Surge", text: "40% velocity increase in terminal checkout", color: "text-emerald-600", bg: "bg-emerald-50" },
              { label: "Conversion Stability", text: "70% of initiated streams reach success", color: "text-indigo-600", bg: "bg-indigo-50" }
            ].map((i, idx) => (
              <div key={idx} className={`p-5 rounded-2xl ${i.bg} border-l-2 ${i.color.replace('text', 'border')} group hover:translate-x-1 transition-transform`}>
                <span className={`text-[9px] font-black uppercase tracking-widest block mb-2 ${i.color}`}>{i.label}</span>
                <p className="text-sm text-neutral-700 font-bold">{i.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-8 border-l-4 border-emerald-500 shadow-sm bg-white">
          <div className="flex items-center gap-3 mb-8">
            <Target className="w-5 h-5 text-emerald-500" />
            <h4 className="text-[10px] font-black text-neutral-900 uppercase tracking-[0.2em]">Optimization Protocols</h4>
          </div>
          <div className="space-y-4">
            {[
              "Simplify authentication handshake layers",
              "Execute recovery pings for ghosted clusters",
              "A/B calibrate payment interface for HNWIs"
            ].map((opt, idx) => (
              <div key={idx} className="flex items-center gap-4 p-5 rounded-2xl bg-neutral-50/50 border border-neutral-100 group hover:bg-emerald-50 transition-all cursor-default scale-100 hover:scale-[1.01]">
                <div className="w-3 h-3 rounded-full bg-emerald-500/20 group-hover:bg-emerald-500/40 border border-emerald-500/30 shadow-[0_0_8px_rgba(16,185,129,0.2)]" />
                <p className="text-sm text-neutral-600 font-bold uppercase tracking-widest">{opt}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}