import React, { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  Home,
  ScanLine,
  History,
  FileCheck2,
  CalendarPlus,
  BookOpen,
  Bell,
  User,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { BrandLogo } from '../components/ui/Feedback';
import { getInitials } from '../utils/media';

const patientNav = [
  { to: '/patient/dashboard', label: 'Home', icon: Home },
  { to: '/patient/scan', label: 'Skin Scan', icon: ScanLine },
  { to: '/patient/review', label: 'Doctor Review', icon: FileCheck2 },
  { to: '/patient/consultations/book', label: 'Book Consultation', icon: CalendarPlus },
  { to: '/patient/history', label: 'History', icon: History },
  { to: '/patient/articles', label: 'Skin Guide', icon: BookOpen },
  { to: '/patient/notifications', label: 'Notifications', icon: Bell },
  { to: '/patient/profile', label: 'Profile', icon: User },
];

export function PatientLayout({ children }: { children: React.ReactNode }) {
  const { session, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const currentNav = patientNav.find((n) => location.pathname.startsWith(n.to));

  return (
    <div className="min-h-screen flex bg-[#F9FAFB]">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-100 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-slate-100">
          <Link to="/patient/dashboard" onClick={() => setSidebarOpen(false)}>
            <BrandLogo accent="purple" />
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
          {patientNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F3E5F5] text-[#6200EA] font-semibold'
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
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-50 mb-2">
            <div className="w-8 h-8 rounded-full bg-[#F3E5F5] text-[#6200EA] flex items-center justify-center text-xs font-bold shrink-0">
              {getInitials(session?.email)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#1A1A2E] truncate">{session?.email}</p>
              <p className="text-[11px] text-[#757575] capitalize">{session?.role} account</p>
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

      {/* Main area */}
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
            <h1 className="text-base sm:text-lg font-bold text-[#1A1A2E]">
              {currentNav?.label || 'Patient Portal'}
            </h1>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              to="/patient/scan"
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#8C45FF] hover:bg-[#7732eb] text-white text-xs font-semibold transition-colors shadow-sm shadow-purple-500/20"
            >
              <ScanLine className="w-4 h-4" />
              New Skin Scan
            </Link>
            <Link
              to="/patient/notifications"
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-[#1A1A2E] transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
