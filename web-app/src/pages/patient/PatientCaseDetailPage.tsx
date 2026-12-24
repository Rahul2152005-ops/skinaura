import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, Stethoscope } from 'lucide-react';
import { consultationService } from '../../services/consultationService';
import type { CaseDetail } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge, SeverityBadge } from '../../components/ui/Badge';
import { ErrorBanner, Skeleton } from '../../components/ui/Feedback';
import { getErrorMessage, resolveMediaUrl } from '../../utils/media';

export default function PatientCaseDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState<CaseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCase = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const res = await consultationService.getPatientCaseDetail(Number(id));
      setData(res);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load consultation details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadCase();
  }, [loadCase]);

  const scanImg = resolveMediaUrl(data?.scan_image);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link to="/patient/history">
          <Button variant="outline" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
            Back to History
          </Button>
        </Link>
        <span className="text-xs font-mono text-[#757575]">Case #{id}</span>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadCase} />}

      {loading ? (
        <Card>
          <Skeleton className="h-72 w-full" />
        </Card>
      ) : data ? (
        <Card padding="lg" className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <h2 className="text-2xl font-extrabold text-[#1A1A2E]">
                Consultation Details
              </h2>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#757575] mt-2">
                {data.doctor_name && (
                  <span className="inline-flex items-center gap-1.5">
                    <Stethoscope className="w-3.5 h-3.5 text-[#06B6D4]" />
                    {data.doctor_name}
                  </span>
                )}
                {data.date && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {data.date}
                  </span>
                )}
                {data.time && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {data.time}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={data.diagnosis ? 'teal' : 'amber'}>
                {data.diagnosis ? 'Completed' : 'Pending Review'}
              </Badge>
              <SeverityBadge severity={data.severity} />
            </div>
          </div>

          <div className="grid md:grid-cols-12 gap-6">
            {scanImg && (
              <div className="md:col-span-5">
                <img
                  src={scanImg}
                  alt="Attached scan"
                  className="w-full rounded-2xl object-cover border border-slate-200 max-h-80"
                />
              </div>
            )}
            <div className={`${scanImg ? 'md:col-span-7' : 'md:col-span-12'} space-y-4`}>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="p-3.5 rounded-xl bg-slate-50">
                  <p className="text-xs text-[#757575]">Body Area</p>
                  <p className="font-semibold text-[#1A1A2E] mt-0.5">{data.body_area || '—'}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50">
                  <p className="text-xs text-[#757575]">Scan Flag</p>
                  <p className="font-semibold text-[#1A1A2E] mt-0.5">
                    {data.disease_name || '—'}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#757575] mb-1">
                  Diagnosis
                </p>
                <p className="text-sm font-semibold text-[#1A1A2E]">
                  {data.diagnosis || 'Awaiting dermatologist diagnosis'}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#757575] mb-1">
                  Treatment Plan
                </p>
                <p className="text-sm text-[#1A1A2E] leading-relaxed">
                  {data.treatment_plan || 'Will be added once the doctor reviews your case.'}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#757575] mb-1">
                  Doctor Notes
                </p>
                <p className="text-sm text-[#1A1A2E] leading-relaxed">
                  {data.doctor_notes || 'No notes yet.'}
                </p>
              </div>
            </div>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
