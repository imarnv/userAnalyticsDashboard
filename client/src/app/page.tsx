'use client';

import { useState } from 'react';
import {
  LayoutDashboard,
  BarChart3,
  Users,
  GitMerge,
  Eye,
  UserCircle,
  Menu,
  X,
  Bell,
  Search
} from 'lucide-react';
import { AdminDashboard } from '@/components/admin-dashboard';
import { AdminAnalytics } from '@/components/admin-analytics';
import { UserAnalyticsScreen } from '@/components/user-analytics-screen';
import { ConversionFunnelScreen } from '@/components/conversion-funnel-screen';
import { UXInsightsScreen } from '@/components/ux-insights-screen';
import { ProfileDashboard } from '@/components/profile-dashboard';

export default function Home() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'admin-analytics', label: 'Traffic Insights', icon: BarChart3 },
    { id: 'user-analytics', label: 'User Behavior', icon: Users },
    { id: 'conversion', label: 'Funnel Analysis', icon: GitMerge },
    { id: 'ux-insights', label: 'UX Health', icon: Eye },
    { id: 'profile', label: 'Account Profile', icon: UserCircle },
  ];

  return (
    <div className="min-h-screen flex bg-white text-neutral-900 overflow-hidden">
      {/* Sidebar Navigation */}
      <aside
        className={`glass-sidebar h-screen transition-all duration-300 ease-in-out z-50 flex flex-col ${isSidebarOpen ? 'w-64' : 'w-20'
          }`}
      >
        <div className="p-6 flex items-center justify-between">
          <div className={`flex items-center gap-3 transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 invisible w-0'}`}>
            <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Users className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight text-neutral-900">User Analytics</span>
          </div>
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 rounded-lg hover:bg-neutral-100 transition-colors"
          >
            {isSidebarOpen ? <X className="w-5 h-5 text-neutral-500" /> : <Menu className="w-5 h-5 text-neutral-500" />}
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group relative ${currentPage === item.id
                ? 'bg-indigo-500/5 text-indigo-600 ring-1 ring-indigo-500/10'
                : 'text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900'
                }`}
            >
              <item.icon className={`w-5 h-5 transition-colors ${currentPage === item.id ? 'text-indigo-600' : 'group-hover:text-neutral-700'}`} />
              {isSidebarOpen && <span className="font-semibold whitespace-nowrap">{item.label}</span>}
              {currentPage === item.id && (
                <div className="absolute left-0 w-1 h-6 bg-indigo-500 rounded-r-full" />
              )}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-neutral-100">
          <div className={`flex items-center gap-3 transition-opacity ${isSidebarOpen ? 'opacity-100' : 'opacity-0'}`}>
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
              <span className="text-emerald-600 font-bold">A</span>
            </div>
            {isSidebarOpen && (
              <div className="flex flex-col">
                <span className="text-sm font-bold text-neutral-900">Arnav Mehta</span>
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Administrator</span>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative bg-[#fcfcfd]">
        {/* Floating Header */}
        <header className="h-16 border-b border-neutral-100 px-8 flex items-center justify-between bg-white/70 backdrop-blur-md sticky top-0 z-40">
          <div className="flex items-center gap-4 flex-1">
            <div className="max-w-md w-full relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input
                type="text"
                placeholder="Search analytics..."
                className="w-full bg-neutral-50 border border-neutral-200 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium"
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 rounded-lg hover:bg-neutral-50 transition-colors relative">
              <Bell className="w-5 h-5 text-neutral-400" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" />
            </button>
            <div className="h-4 w-[1px] bg-neutral-200 mx-2" />
            <span className="text-sm font-bold text-neutral-500 uppercase tracking-widest text-[10px]">
              {navItems.find(i => i.id === currentPage)?.label}
            </span>
          </div>
        </header>

        {/* Scrollable Content wrapper */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar relative">
          <div className="max-w-[1280px] mx-auto animate-fade-in-up">
            {currentPage === 'dashboard' && <AdminDashboard />}
            {currentPage === 'admin-analytics' && <AdminAnalytics />}
            {currentPage === 'user-analytics' && <UserAnalyticsScreen />}
            {currentPage === 'conversion' && <ConversionFunnelScreen />}
            {currentPage === 'ux-insights' && <UXInsightsScreen />}
            {currentPage === 'profile' && <ProfileDashboard />}
          </div>
        </div>
      </main>
    </div>
  );
}