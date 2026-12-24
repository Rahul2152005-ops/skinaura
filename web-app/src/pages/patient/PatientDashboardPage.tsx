import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ScanLine,
  CalendarPlus,
  History,
  FileCheck2,
  Stethoscope,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { profileService } from '../../services/profileService';
import { scanService } from '../../services/scanService';
import { consultationService } from '../../services/consultationService';
import type {
  CaseDetail,
  ConsultationHistoryItem,
  DoctorSummary,
  PatientProfile,
} from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge, SeverityBadge } from '../../components/ui/Badge';
import { EmptyState, ErrorBanner, Skeleton } from '../../components/ui/Feedback';
import { getErrorMessage, getInitials } from '../../utils/media';

export default function PatientDashboardPage() {
  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [scanCount, setScanCount] = useState<number>(0);
  const [consultations, setConsultations] = useState<ConsultationHistoryItem[]>([]);
  const [doctors, setDoctors] = useState<DoctorSummary[]>([]);
  const [latestCase, setLatestCase] = useState<CaseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [profRes, countRes, historyRes, doctorsRes] = await Promise.all([
        profileService.getPatientProfile(),
        scanService.getMyScanCount(),
        consultationService.getHistory(),
        consultationService.listDoctors(),
      ]);
      setProfile(profRes);
      setScanCount(countRes.scan_count);
      setConsultations(historyRes);
      setDoctors(doctorsRes);

      try {
        const latest = await consultationService.getPatientLatestCase();
        setLatestCase(latest);
      } catch {
        setLatestCase(null);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const completedCount = consultations.filter((c) => c.status === 'Completed').length;
  const pendingCount = consultations.filter((c) => c.status === 'Pending').length;

  return (
    <div className="space-y-6">
      {error && <ErrorBanner message={error} onRetry={loadDashboard} />}

      {/* Hero Greeting Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#8C45FF] to-[#6200EA] text-white p-6 sm:p-8 shadow-lg shadow-purple-500/15">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <p className="text-purple-100 text-xs font-semibold uppercase tracking-wider mb-1">
              Patient Wellness Dashboard
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {loading ? 'Loading...' : `Hi, ${profile?.full_name || 'Welcome'}!`}
            </h2>
            <p className="text-purple-100 text-sm mt-1.5 max-w-xl">
              Upload a skin photo for screening analysis, track your scans, or book a review with
              a registered dermatologist.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/patient/scan">
              <Button
                className="bg-white text-[#6200EA] hover:bg-purple-50 shadow-none"
                icon={<ScanLine className="w-4 h-4" />}
              >
                Start Skin Scan
              </Button>
            </Link>
            <Link to="/patient/consultations/book">
              <Button
                variant="outline"
                className="border-white/30 bg-white/10 text-white hover:bg-white/20"
                icon={<CalendarPlus className="w-4 h-4" />}
              >
                Book Consultation
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Live Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} padding="md">
              <Skeleton className="h-4 w-24 mb-3" />
              <Skeleton className="h-8 w-16" />
            </Card>
          ))
        ) : (
          <>
            <Card>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#757575]">Total Scans</span>
                <div className="w-8 h-8 rounded-xl bg-[#F3E5F5] text-[#8C45FF] flex items-center justify-center">
                  <ScanLine className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-[#1A1A2E]">{scanCount}</p>
            </Card>

            <Card>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#757575]">Consultations</span>
                <div className="w-8 h-8 rounded-xl bg-[#E3F2FD] text-[#2962FF] flex items-center justify-center">
                  <CalendarPlus className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-[#1A1A2E]">{consultations.length}</p>
            </Card>

            <Card>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#757575]">Pending Reviews</span>
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-[#1A1A2E]">{pendingCount}</p>
            </Card>

            <Card>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#757575]">Completed</span>
                <div className="w-8 h-8 rounded-xl bg-[#E0F2F1] text-[#00796B] flex items-center justify-center">
                  <FileCheck2 className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-[#1A1A2E]">{completedCount}</p>
            </Card>
          </>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Latest Doctor Review */}
        <div className="lg:col-span-7 space-y-6">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#1A1A2E]">Latest Doctor Review</h3>
              <Link
                to="/patient/review"
                className="text-xs font-semibold text-[#8C45FF] hover:underline inline-flex items-center gap-1"
              >
                View full record <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ) : latestCase ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="teal">Completed</Badge>
                  <SeverityBadge severity={latestCase.severity} />
                  {latestCase.disease_name && (
                    <Badge variant="purple">{latestCase.disease_name}</Badge>
                  )}
                </div>
                <div>
                  <p className="text-xs text-[#757575] font-medium">Diagnosis</p>
                  <p className="text-sm font-semibold text-[#1A1A2E] mt-0.5">
                    {latestCase.diagnosis || 'Pending diagnosis'}
                  </p>
                </div>
                {latestCase.treatment_plan && (
                  <div>
                    <p className="text-xs text-[#757575] font-medium">Treatment Plan</p>
                    <p className="text-sm text-[#1A1A2E] mt-0.5 leading-relaxed">
                      {latestCase.treatment_plan}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <EmptyState
                icon={<FileCheck2 className="w-6 h-6" />}
                title="No completed reviews yet"
                description="Once a dermatologist submits a diagnosis for one of your consultations, it will appear here."
                action={
                  <Link to="/patient/consultations/book">
                    <Button size="sm">Book a Consultation</Button>
                  </Link>
                }
              />
            )}
          </Card>

          {/* Recent Consultations */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#1A1A2E]">Recent Consultations</h3>
              <Link
                to="/patient/history"
                className="text-xs font-semibold text-[#8C45FF] hover:underline inline-flex items-center gap-1"
              >
                All history <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : consultations.length === 0 ? (
              <EmptyState
                icon={<History className="w-6 h-6" />}
                title="No consultations booked"
                description="Scan a skin area and share it with one of our dermatologists to get started."
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {consultations.slice(0, 5).map((item) => (
                  <Link
                    key={item.id}
                    to={`/patient/cases/${item.id}`}
                    className="flex items-center justify-between py-3 hover:bg-slate-50 -mx-2 px-2 rounded-xl transition-colors"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#1A1A2E]">{item.doctor_name}</p>
                      <p className="text-xs text-[#757575] capitalize">
                        {item.consultation_type} • {item.date}
                      </p>
                    </div>
                    <Badge variant={item.status === 'Completed' ? 'teal' : 'amber'}>
                      {item.status}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Specialists List (live from /api/doctors/) */}
        <div className="lg:col-span-5">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#1A1A2E]">Available Specialists</h3>
              <Stethoscope className="w-4.5 h-4.5 text-[#8C45FF]" />
            </div>
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : doctors.length === 0 ? (
              <p className="text-sm text-[#757575] py-6 text-center">
                No registered doctors found yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {doctors.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-100 hover:border-purple-200 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-cyan-50 text-[#06B6D4] flex items-center justify-center font-bold text-xs shrink-0">
                        {getInitials(doc.full_name)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1A1A2E] truncate">
                          {doc.full_name}
                        </p>
                        <p className="text-xs text-[#757575] truncate">{doc.email}</p>
                      </div>
                    </div>
                    <Link
                      to={`/patient/consultations/book?doctor=${doc.id}`}
                      className="text-xs font-semibold text-[#8C45FF] hover:underline shrink-0"
                    >
                      Book
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
