import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileCheck2, CalendarPlus, ArrowLeft } from 'lucide-react';
import { consultationService } from '../../services/consultationService';
import type { CaseDetail } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge, SeverityBadge } from '../../components/ui/Badge';
import { EmptyState, Skeleton } from '../../components/ui/Feedback';
import { resolveMediaUrl } from '../../utils/media';

export default function PatientReviewPage() {
  const [data, setData] = useState<CaseDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const loadLatest = useCallback(async () => {
    setLoading(true);
    try {
      const res = await consultationService.getPatientLatestCase();
      setData(res);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLatest();
  }, [loadLatest]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-80 w-full rounded-2xl" />
      </div>
    );
  }

  const scanImg = resolveMediaUrl(data?.scan_image);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#1A1A2E]">Doctor Review</h2>
          <p className="text-sm text-[#757575] mt-1">
            Your latest completed medical consultation record from a SkinAura dermatologist.
          </p>
        </div>
        <Link to="/patient/history">
          <Button variant="outline" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
            All Records
          </Button>
        </Link>
      </div>

      {!data ? (
        <Card>
          <EmptyState
            icon={<FileCheck2 className="w-6 h-6" />}
            title="No completed consultation yet"
            description="After a dermatologist reviews your case and submits a diagnosis, your complete consultation record will appear here."
            action={
              <Link to="/patient/consultations/book">
                <Button icon={<CalendarPlus className="w-4 h-4" />}>Book Consultation</Button>
              </Link>
            }
          />
        </Card>
      ) : (
        <Card padding="lg" className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-xl font-extrabold text-[#1A1A2E]">
                Medical Consultation Record
              </h3>
              <p className="text-xs text-[#757575] mt-1">
                Patient: {data.patient_name} • Body Area: {data.body_area}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="teal">Completed</Badge>
              <SeverityBadge severity={data.severity} />
            </div>
          </div>

          <div className="grid md:grid-cols-12 gap-6">
            {scanImg && (
              <div className="md:col-span-5">
                <img
                  src={scanImg}
                  alt="Reviewed skin scan"
                  className="w-full rounded-2xl object-cover border border-slate-200 max-h-80"
                />
              </div>
            )}
            <div className={`${scanImg ? 'md:col-span-7' : 'md:col-span-12'} space-y-4`}>
              <div className="rounded-2xl bg-[#F3E5F5]/60 p-4 border border-purple-100">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6200EA] mb-1">
                  Doctor&apos;s Diagnosis
                </p>
                <p className="text-base font-bold text-[#1A1A2E]">
                  {data.diagnosis || 'Pending'}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#757575] mb-1">
                  Treatment Plan
                </p>
                <p className="text-sm text-[#1A1A2E] leading-relaxed">
                  {data.treatment_plan || 'No treatment plan entered.'}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#757575] mb-1">
                  Doctor Notes
                </p>
                <p className="text-sm text-[#1A1A2E] leading-relaxed">
                  {data.doctor_notes || 'No additional notes.'}
                </p>
              </div>
              {data.disease_name && (
                <div className="pt-3 border-t border-slate-100 text-xs text-[#757575]">
                  Initial Scan Flag: <strong className="text-[#1A1A2E]">{data.disease_name}</strong>
                  {data.confidence != null && ` (${data.confidence.toFixed(1)}%)`}
                </div>
              )}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
