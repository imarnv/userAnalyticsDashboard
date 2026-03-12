'use client';

import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onError?: (error: Error, info: React.ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    if (this.props.onError) {
      this.props.onError(error, info);
    }
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div className="glass-card p-16 text-center border-rose-100 bg-white shadow-xl max-w-2xl mx-auto my-10">
          <div className="w-20 h-20 bg-rose-50 rounded-[2rem] flex items-center justify-center mx-auto mb-8 border border-rose-100 shadow-inner">
            <AlertCircle className="w-10 h-10 text-rose-500" />
          </div>
          <h2 className="text-3xl font-black text-neutral-900 tracking-tighter mb-4 uppercase">Fragment Collision</h2>
          <p className="text-[10px] font-black text-neutral-400 mb-10 uppercase tracking-[0.25em] leading-relaxed max-w-sm mx-auto">
            An unforeseen anomaly has disrupted this UI stream segment. The data cluster is temporarily out of sync.
          </p>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            className="flex items-center gap-3 mx-auto px-10 py-4 bg-neutral-900 text-white text-[10px] font-black rounded-2xl hover:bg-black transition-all uppercase tracking-[0.3em] shadow-2xl shadow-neutral-200"
          >
            <RefreshCw className="w-4 h-4 animate-spin-slow" />
            Re-Initialize Cluster
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
