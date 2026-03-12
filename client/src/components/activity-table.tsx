'use client';

import { Activity, ChevronLeft, ChevronRight } from 'lucide-react';
import { PAGE_SIZE } from '@/hooks/useUserAnalytics';
import type { ActivityRow } from '@/hooks/useUserAnalytics';

function Pagination({ page, total, onPage }: { page: number; total: number; onPage: (p: number) => void }) {
  const totalPages = Math.ceil(total / PAGE_SIZE);
  if (totalPages <= 1) return null;
  return (
    <nav className="flex items-center justify-between mt-6 px-2">
      <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
        Showing {(page - 1) * PAGE_SIZE + 1}-{Math.min(page * PAGE_SIZE, total)} of {total}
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

interface ActivityTableProps {
  activityPage: ActivityRow[];
  totalActivityRows: number;
  page: number;
  setPage: (p: number) => void;
}

export function ActivityTable({ activityPage, totalActivityRows, page, setPage }: ActivityTableProps) {
  return (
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
                {['Sync Time', 'Interaction Node', 'Load', 'Persona', 'Interface'].map((h) => (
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
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-tighter ${
                      row.userType === 'Registered'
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
  );
}
