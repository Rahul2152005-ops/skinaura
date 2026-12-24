import React, { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Bell,
  UserCircle2,
  LogOut,
  Menu,
  X,
  Stethoscope,
} from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { BrandLogo } from '../components/ui/Feedback';
import { getInitials } from '../utils/media';

const doctorNav = [
  { to: '/doctor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/doctor/cases', label: 'Patient Cases', icon: ClipboardList },
  { to: '/doctor/notifications', label: 'Notifications', icon: Bell },
  { to: '/doctor/profile', label: 'Profile', icon: UserCircle2 },
];

export function DoctorLayout({ children }: { children: React.ReactNode }) {
  const { session, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const currentNav = doctorNav.find((n) => location.pathname.startsWith(n.to));

  return (
    <div className="min-h-screen flex bg-[#F9FAFB]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-100 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-slate-100">
          <Link to="/doctor/dashboard" onClick={() => setSidebarOpen(false)}>
            <BrandLogo accent="cyan" />
          </Link>
          <button
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {doctorNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-cyan-50 text-cyan-700 font-semibold'
                      : 'text-[#616161] hover:bg-slate-50 hover:text-[#1A1A2E]'
                  }`
                }
              >
                <Icon className="w-4.5 h-4.5 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-100">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-cyan-50/60 mb-2">
            <div className="w-8 h-8 rounded-full bg-[#06B6D4] text-white flex items-center justify-center text-xs font-bold shrink-0">
              {getInitials(session?.email)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#1A1A2E] truncate">{session?.email}</p>
              <p className="text-[11px] text-cyan-700 font-medium">Dermatologist</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur border-b border-slate-100 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 -ml-2 rounded-xl text-slate-600 hover:bg-slate-100"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <Stethoscope className="w-4.5 h-4.5 text-[#06B6D4]" />
              <h1 className="text-base sm:text-lg font-bold text-[#1A1A2E]">
                {currentNav?.label || 'Doctor Portal'}
              </h1>
            </div>
          </div>
          <Link
            to="/doctor/cases"
            className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#06B6D4] hover:bg-[#0891b2] text-white text-xs font-semibold transition-colors shadow-sm shadow-cyan-500/20"
          >
            <ClipboardList className="w-4 h-4" />
            Review Cases
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
