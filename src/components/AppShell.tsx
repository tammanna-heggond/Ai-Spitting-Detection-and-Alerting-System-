import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  BookOpen,
  History,
  Home,
  LayoutDashboard,
  Menu,
  Server,
  Video,
  X,
} from 'lucide-react';
import { useDetections } from '../context/DetectionContext';
import { BrandMark } from './BrandMark';

interface AppShellProps {
  title: string;
  subtitle?: string;
  primaryAction?: React.ReactNode;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/monitor', label: 'Live Monitoring', icon: Video },
  { to: '/alerts', label: 'Detection Alerts', icon: Bell },
  { to: '/history', label: 'Detection History', icon: History },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/about', label: 'About Project', icon: BookOpen },
];

export function AppShell({ title, subtitle, primaryAction, children }: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { events, connectionMode, setConfigModalOpen } = useDetections();
  const location = useLocation();

  const unacknowledgedCount = events.filter((e) => !e.acknowledged).length;

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#1A263D] bg-[#0A101D] z-30">
        <div className="h-16 flex items-center px-6 border-b border-[#1A263D]">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-slate-100 whitespace-nowrap shrink-0"
          >
            <BrandMark className="w-6 h-6 shrink-0" />
            <span>HygieneVision</span>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Workspace navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const isActive = location.pathname === to;
            return (
              <NavLink
                key={to}
                to={to}
                className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-blue-600/15 text-blue-300 border border-blue-500/25'
                    : 'text-slate-400 hover:bg-[#121B2E] hover:text-slate-100 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{label}</span>
                </span>
                {to === '/alerts' && unacknowledgedCount > 0 && (
                  <span className="font-mono text-xs tabular-nums text-red-400">
                    {unacknowledgedCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Workspace Footer & Backend Config trigger */}
        <div className="p-4 border-t border-[#1A263D] space-y-3">
          <button
            type="button"
            onClick={() => setConfigModalOpen(true)}
            className="w-full rounded-lg border border-[#1F2E4A] bg-[#0F172A] px-3.5 py-2.5 text-left hover:border-blue-500/40 transition-colors"
          >
            <div className="flex items-center justify-between text-xs font-medium text-slate-200">
              <span className="flex items-center gap-2">
                <Server className="w-3.5 h-3.5 text-cyan-400" />
                <span>AI Backend</span>
              </span>
              <span
                className={`font-mono text-[11px] ${
                  connectionMode === 'connected' ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {connectionMode === 'connected' ? 'Connected' : 'Demo Mode'}
              </span>
            </div>
            <div className="mt-1 text-[11px] text-slate-400 truncate">
              Configure FastAPI / Flask API
            </div>
          </button>

          <Link
            to="/"
            className="flex items-center gap-2 px-2 py-1 text-xs text-slate-400 hover:text-slate-200 transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Return to Overview</span>
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] bg-[#0A101D] border-r border-[#1A263D] flex flex-col z-10">
            <div className="h-14 flex items-center justify-between px-5 border-b border-[#1A263D]">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-slate-100 whitespace-nowrap"
              >
                <BrandMark className="w-6 h-6" />
                <span>HygieneVision</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-100 rounded-lg"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
                const isActive = location.pathname === to;
                return (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-600/15 text-blue-300 border border-blue-500/25'
                        : 'text-slate-300 hover:bg-[#121B2E]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{label}</span>
                    </span>
                    {to === '/alerts' && unacknowledgedCount > 0 && (
                      <span className="font-mono text-xs tabular-nums text-red-400">
                        {unacknowledgedCount}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>
            <div className="p-4 border-t border-[#1A263D] space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setConfigModalOpen(true);
                }}
                className="w-full rounded-lg border border-[#1F2E4A] bg-[#0F172A] px-3.5 py-2.5 text-left text-xs text-slate-200 flex items-center justify-between"
              >
                <span>Backend Settings</span>
                <span className="font-mono text-amber-400">
                  {connectionMode === 'connected' ? 'Connected' : 'Demo Mode'}
                </span>
              </button>
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-2 py-2 text-xs text-slate-400 hover:text-slate-200"
              >
                Return to Overview
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Compact Top Header */}
        <header className="sticky top-0 z-20 h-14 lg:h-16 border-b border-[#1A263D] bg-[#070B14]/95 backdrop-blur-sm px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-300 hover:text-white rounded-lg"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-500 whitespace-nowrap">
                HygieneVision
              </span>
              <span className="hidden sm:inline text-slate-600" aria-hidden="true">
                /
              </span>
              <h1 className="text-sm sm:text-base font-semibold text-slate-100 truncate">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {primaryAction ?? (
              <Link
                to="/monitor"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
              >
                <Video className="w-3.5 h-3.5" />
                <span>Live Monitor</span>
              </Link>
            )}
          </div>
        </header>

        {/* Optional contextual page intro */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto">
          {subtitle && <p className="text-sm text-slate-400 mb-6 max-w-3xl">{subtitle}</p>}
          {children}
        </main>
      </div>
    </div>
  );
}
