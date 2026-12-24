import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCircle2, Clock } from 'lucide-react';
import { consultationService } from '../../services/consultationService';
import type { ConsultationHistoryItem } from '../../types';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { EmptyState, ErrorBanner, Skeleton } from '../../components/ui/Feedback';
import { getErrorMessage } from '../../utils/media';

export default function PatientNotificationsPage() {
  const [items, setItems] = useState<ConsultationHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await consultationService.getHistory();
      setItems(res);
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
        <h2 className="text-2xl font-extrabold text-[#1A1A2E]">Notifications</h2>
        <p className="text-sm text-[#757575] mt-1">
          Live status updates generated from your real consultation records.
        </p>
      </div>

      {error && <ErrorBanner message={error} onRetry={load} />}

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
        </div>
      ) : items.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Bell className="w-6 h-6" />}
            title="You are all caught up"
            description="Notifications for pending and completed dermatologist reviews will appear here."
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const completed = item.status === 'Completed';
            return (
              <Link key={item.id} to={`/patient/cases/${item.id}`}>
                <Card
                  padding="sm"
                  className={`flex items-start gap-4 transition-colors hover:border-purple-200 ${
                    completed ? 'bg-[#F0FDF4]/60' : 'bg-[#FFF7ED]/60'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      completed ? 'bg-[#E0F2F1] text-[#00796B]' : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {completed ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <Clock className="w-5 h-5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#1A1A2E]">
                        {completed
                          ? `Diagnosis ready from ${item.doctor_name}`
                          : `Consultation pending with ${item.doctor_name}`}
                      </p>
                      <Badge variant={completed ? 'teal' : 'amber'}>{item.status}</Badge>
                    </div>
                    <p className="text-xs text-[#757575] mt-1">
                      Case #{item.id} • {item.date} • Click to view details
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
