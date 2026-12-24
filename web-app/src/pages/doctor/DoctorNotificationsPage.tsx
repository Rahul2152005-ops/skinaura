import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, AlertCircle } from 'lucide-react';
import { doctorService } from '../../services/doctorService';
import type { DoctorPatientCase } from '../../types';
import { Card } from '../../components/ui/Card';
import { SeverityBadge } from '../../components/ui/Badge';
import { EmptyState, ErrorBanner, Skeleton } from '../../components/ui/Feedback';
import { formatDate, getErrorMessage } from '../../utils/media';

export default function DoctorNotificationsPage() {
  const [cases, setCases] = useState<DoctorPatientCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await doctorService.getPatientCases();
      setCases(res);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load notifications.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#1A1A2E]">Doctor Notifications</h2>
        <p className="text-sm text-[#757575] mt-1">
          Live alerts generated from your assigned patient cases.
        </p>
      </div>

      {error && <ErrorBanner message={error} onRetry={load} />}

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
        </div>
      ) : cases.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Bell className="w-6 h-6" />}
            title="No notifications yet"
            description="New patient case assignments will appear here automatically."
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {cases.map((c) => {
            const severe = c.severity.toLowerCase() === 'severe';
            return (
              <Link key={c.id} to={`/doctor/cases/${c.id}`}>
                <Card
                  padding="sm"
                  className={`flex items-start gap-4 transition-colors hover:border-cyan-200 ${
                    severe ? 'bg-[#FEF2F2]/70' : 'bg-[#FFF7ED]/50'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      severe ? 'bg-red-100 text-red-600' : 'bg-cyan-100 text-[#0891b2]'
                    }`}
                  >
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#1A1A2E]">
                        Patient case from {c.patient_name}
                      </p>
                      <SeverityBadge severity={c.severity} />
                    </div>
                    <p className="text-xs text-[#757575] mt-1 truncate">
                      {c.symptoms} • {formatDate(c.created_at)}
                    </p>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
