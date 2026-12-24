import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Clock,
  CheckCircle2,
  ClipboardList,
  ArrowRight,
  Stethoscope,
} from 'lucide-react';
import { doctorService } from '../../services/doctorService';
import { profileService } from '../../services/profileService';
import type { DoctorDashboardStats, DoctorPatientCase, DoctorProfile } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { SeverityBadge } from '../../components/ui/Badge';
import { EmptyState, ErrorBanner, Skeleton } from '../../components/ui/Feedback';
import { formatDate, getErrorMessage, getInitials, resolveMediaUrl } from '../../utils/media';

export default function DoctorDashboardPage() {
  const [profile, setProfile] = useState<DoctorProfile | null>(null);
  const [stats, setStats] = useState<DoctorDashboardStats | null>(null);
  const [cases, setCases] = useState<DoctorPatientCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [profRes, statsRes, casesRes] = await Promise.all([
        profileService.getDoctorProfile(),
        doctorService.getDashboardStats(),
        doctorService.getPatientCases(),
      ]);
      setProfile(profRes);
      setStats(statsRes);
      setCases(casesRes);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load doctor dashboard.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="space-y-6">
      {error && <ErrorBanner message={error} onRetry={loadData} />}

      {/* Cyan Doctor Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#06B6D4] to-[#0891b2] text-white p-6 sm:p-8 shadow-lg shadow-cyan-500/15">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <p className="text-cyan-50 text-xs font-semibold uppercase tracking-wider mb-1">
              Dermatologist Workspace
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {loading ? 'Loading...' : `Welcome, ${profile?.full_name || 'Doctor'}`}
            </h2>
            <p className="text-cyan-50 text-sm mt-1.5 max-w-xl">
              Review assigned patient skin cases, inspect uploaded scans, and provide diagnoses
              and treatment plans.
            </p>
          </div>
          <Link to="/doctor/cases" className="shrink-0">
            <Button
              className="bg-white text-[#0891b2] hover:bg-cyan-50 shadow-none"
              icon={<ClipboardList className="w-4 h-4" />}
            >
              Open Patient Cases
            </Button>
          </Link>
        </div>
      </div>

      {/* Real Stats from /api/doctor/dashboard/stats/ */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <Skeleton className="h-4 w-28 mb-3" />
              <Skeleton className="h-9 w-16" />
            </Card>
          ))
        ) : (
          <>
            <Card>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#757575]">Total Patients</span>
                <div className="w-9 h-9 rounded-xl bg-cyan-50 text-[#06B6D4] flex items-center justify-center">
                  <Users className="w-4.5 h-4.5" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-[#1A1A2E]">
                {stats?.total_patients ?? 0}
              </p>
            </Card>

            <Card>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#757575]">Pending Cases</span>
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Clock className="w-4.5 h-4.5" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-[#1A1A2E]">
                {stats?.pending_cases ?? 0}
              </p>
            </Card>

            <Card>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#757575]">Completed Today</span>
                <div className="w-9 h-9 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center">
                  <CheckCircle2 className="w-4.5 h-4.5" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-[#1A1A2E]">
                {stats?.completed_today ?? 0}
              </p>
            </Card>
          </>
        )}
      </div>

      {/* Recent Assigned Cases */}
      <Card>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-base font-bold text-[#1A1A2E]">Recent Assigned Patient Cases</h3>
          <Link
            to="/doctor/cases"
            className="text-xs font-semibold text-[#0891b2] hover:underline inline-flex items-center gap-1"
          >
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : cases.length === 0 ? (
          <EmptyState
            icon={<Stethoscope className="w-6 h-6" />}
            title="No patient cases assigned yet"
            description="New consultations booked with you by patients will appear here automatically."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs font-semibold text-[#757575] uppercase tracking-wider">
                  <th className="pb-3 pr-4">Patient</th>
                  <th className="pb-3 pr-4">Symptoms</th>
                  <th className="pb-3 pr-4">Severity</th>
                  <th className="pb-3 pr-4">Submitted</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cases.slice(0, 6).map((c) => {
                  const avatar = resolveMediaUrl(c.patient_image);
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          {avatar ? (
                            <img
                              src={avatar}
                              alt={c.patient_name}
                              className="w-9 h-9 rounded-full object-cover border border-slate-200"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-cyan-50 text-[#0891b2] flex items-center justify-center text-xs font-bold">
                              {getInitials(c.patient_name)}
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-[#1A1A2E]">{c.patient_name}</p>
                            <p className="text-xs text-[#757575]">
                              {c.patient_age ? `Age ${c.patient_age}` : 'Age not set'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 text-[#757575] max-w-xs truncate">
                        {c.symptoms}
                      </td>
                      <td className="py-3.5 pr-4">
                        <SeverityBadge severity={c.severity} />
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-[#757575] whitespace-nowrap">
                        {formatDate(c.created_at)}
                      </td>
                      <td className="py-3.5 text-right">
                        <Link to={`/doctor/cases/${c.id}`}>
                          <Button variant="doctor" size="sm">
                            Review
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
