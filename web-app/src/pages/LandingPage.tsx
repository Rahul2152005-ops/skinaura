import { Link, Navigate } from 'react-router-dom';
import {
  ScanLine,
  Stethoscope,
  ShieldCheck,
  Clock,
  ArrowRight,
  CheckCircle2,
  User,
} from 'lucide-react';
import { BrandLogo } from '../components/ui/Feedback';
import { useAuth } from '../store/AuthContext';

export default function LandingPage() {
  const { isAuthenticated, session } = useAuth();

  if (isAuthenticated && session) {
    return (
      <Navigate
        to={session.role === 'doctor' ? '/doctor/dashboard' : '/patient/dashboard'}
        replace
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <BrandLogo />
          <div className="flex items-center gap-2.5 sm:gap-4">
            <Link
              to="/login"
              className="text-sm font-semibold text-[#1A1A2E] hover:text-[#8C45FF] px-3 py-2 transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#8C45FF] hover:bg-[#7732eb] text-white text-sm font-semibold px-4 py-2 transition-colors shadow-sm shadow-purple-500/20"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#F3E5F5] text-[#6200EA] px-3.5 py-1.5 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              Connected Dermatology Care • Web & Android Sync
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#1A1A2E] tracking-tight leading-[1.08]">
              Intelligent skin analysis &{' '}
              <span className="text-[#8C45FF]">dermatologist reviews</span> in one place.
            </h1>
            <p className="text-base sm:text-lg text-[#757575] max-w-2xl leading-relaxed">
              Upload a photo of your skin concern, track your complete scan history, and connect
              directly with dermatologists for diagnosis and personalized treatment plans — using
              the same SkinAura account as the Android app.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to="/register?role=patient"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8C45FF] hover:bg-[#7732eb] text-white text-sm font-semibold px-6 py-3.5 shadow-md shadow-purple-500/25 transition-all"
              >
                <User className="w-4 h-4" />
                Continue as Patient
              </Link>
              <Link
                to="/register?role=doctor"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#06B6D4] hover:bg-[#0891b2] text-white text-sm font-semibold px-6 py-3.5 shadow-md shadow-cyan-500/20 transition-all"
              >
                <Stethoscope className="w-4 h-4" />
                Continue as Doctor
              </Link>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs text-[#757575] font-medium">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
                Shared Django & MySQL Backend
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
                JWT Role-Based Access
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
                Responsive Desktop & Mobile UI
              </span>
            </div>
          </div>

          {/* Right Feature Card */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 p-6 sm:p-8 space-y-5">
              <h2 className="text-lg font-bold text-[#1A1A2E]">How SkinAura Works</h2>
              <div className="space-y-4">
                {[
                  {
                    icon: ScanLine,
                    bg: 'bg-[#F3E5F5] text-[#8C45FF]',
                    title: '1. Capture or Upload Skin Scan',
                    desc: 'Upload clear JPG/PNG photos directly from your computer or phone browser.',
                  },
                  {
                    icon: Clock,
                    bg: 'bg-[#E3F2FD] text-[#2962FF]',
                    title: '2. Review Analysis & History',
                    desc: 'See condition details, symptoms, confidence scores, and save scans securely.',
                  },
                  {
                    icon: Stethoscope,
                    bg: 'bg-cyan-50 text-[#06B6D4]',
                    title: '3. Book Specialist Consultation',
                    desc: 'Send your scan to a registered dermatologist and receive a written treatment plan.',
                  },
                ].map((step) => {
                  const Icon = step.icon;
                  return (
                    <div
                      key={step.title}
                      className="flex items-start gap-4 p-4 rounded-2xl bg-[#F9FAFB] border border-slate-100"
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${step.bg}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#1A1A2E]">{step.title}</h3>
                        <p className="text-xs text-[#757575] mt-0.5 leading-relaxed">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-[#757575]">
                <span>Already have an Android account?</span>
                <Link to="/login" className="font-semibold text-[#8C45FF] hover:underline">
                  Sign in here →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="mt-auto border-t border-slate-200/70 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#757575]">
          <p>© {new Date().getFullYear()} SkinAura. Web portal synced with the SkinAura Django API.</p>
          <p>For educational & screening support — always follow your dermatologist&apos;s advice.</p>
        </div>
      </footer>
    </div>
  );
}
