'use client';

export interface TooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number }>;
  label?: string;
}

export function ChartTooltip({ active, payload, label }: TooltipProps) {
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
}
