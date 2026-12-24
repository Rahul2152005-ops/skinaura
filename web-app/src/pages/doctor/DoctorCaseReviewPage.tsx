import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, User } from 'lucide-react';
import { doctorService } from '../../services/doctorService';
import { useToast } from '../../store/ToastContext';
import type { CaseDetail, SeverityLevel } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { Badge, SeverityBadge } from '../../components/ui/Badge';
import { ErrorBanner, Skeleton } from '../../components/ui/Feedback';
import { getErrorMessage, resolveMediaUrl } from '../../utils/media';

export default function DoctorCaseReviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [detail, setDetail] = useState<CaseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [diagnosis, setDiagnosis] = useState('');
  const [severity, setSeverity] = useState<SeverityLevel>('mild');
  const [treatmentPlan, setTreatmentPlan] = useState('');
  const [doctorNotes, setDoctorNotes] = useState('');

  const loadDetail = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const res = await doctorService.getCaseDetail(Number(id));
      setDetail(res);
      setDiagnosis(res.diagnosis || '');
      const sev = (res.severity || 'mild').toLowerCase();
      setSeverity(sev === 'severe' || sev === 'moderate' ? sev : 'mild');
      setTreatmentPlan(res.treatment_plan || '');
      setDoctorNotes(res.doctor_notes || '');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load case details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    if (!diagnosis.trim()) {
      showToast('Please enter a diagnosis before submitting.', 'error');
      return;
    }

    setSaving(true);
    try {
      await doctorService.updateCase(Number(id), {
        diagnosis: diagnosis.trim(),
        severity,
        treatment_plan: treatmentPlan.trim(),
        doctor_notes: doctorNotes.trim(),
      });
      showToast('Consultation review submitted successfully!', 'success');
      navigate('/doctor/cases');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to submit review.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const scanImg = resolveMediaUrl(detail?.scan_image);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link to="/doctor/cases">
          <Button variant="outline" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
            Back to Cases
          </Button>
        </Link>
        <span className="text-xs font-mono text-[#757575]">Case #{id}</span>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadDetail} />}

      {loading ? (
        <div className="grid lg:grid-cols-12 gap-6">
          <Skeleton className="lg:col-span-5 h-96 rounded-2xl" />
          <Skeleton className="lg:col-span-7 h-96 rounded-2xl" />
        </div>
      ) : detail ? (
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Patient & Scan Info */}
          <div className="lg:col-span-5 space-y-5">
            <Card>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-cyan-50 text-[#0891b2] flex items-center justify-center">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#1A1A2E]">{detail.patient_name}</h3>
                  <p className="text-xs text-[#757575]">
                    {detail.patient_age ? `Age ${detail.patient_age}` : 'Age N/A'} •{' '}
                    {detail.patient_gender || 'Gender N/A'}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50">
                  <p className="text-[#757575]">Body Area</p>
                  <p className="font-semibold text-[#1A1A2E] mt-0.5">{detail.body_area || '—'}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50">
                  <p className="text-[#757575] mb-1">Current Severity</p>
                  <SeverityBadge severity={detail.severity} />
                </div>
              </div>
            </Card>

            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#1A1A2E]">Attached Skin Scan</h3>
                {detail.confidence != null && (
                  <Badge variant="purple">{detail.confidence.toFixed(1)}%</Badge>
                )}
              </div>
              {scanImg ? (
                <img
                  src={scanImg}
                  alt="Patient skin scan"
                  className="w-full rounded-2xl object-cover border border-slate-200 max-h-72"
                />
              ) : (
                <div className="h-44 rounded-2xl bg-slate-100 flex items-center justify-center text-xs text-[#757575]">
                  No scan image attached
                </div>
              )}
              {detail.disease_name && (
                <p className="text-xs text-[#757575]">
                  Initial Scan Flag:{' '}
                  <strong className="text-[#1A1A2E]">{detail.disease_name}</strong>
                </p>
              )}
              {detail.symptoms && (
                <p className="text-xs text-[#757575]">
                  Symptoms: <span className="text-[#1A1A2E]">{detail.symptoms}</span>
                </p>
              )}
            </Card>
          </div>

          {/* Diagnosis Form */}
          <Card padding="lg" className="lg:col-span-7">
            <h2 className="text-xl font-extrabold text-[#1A1A2E] mb-1">Submit Medical Review</h2>
            <p className="text-xs text-[#757575] mb-6">
              Your diagnosis and treatment plan are immediately visible to the patient in both the
              web portal and Android app.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Diagnosis"
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="e.g. Atopic Dermatitis / Plaque Psoriasis"
                required
              />

              <Select
                label="Assessed Severity"
                value={severity}
                onChange={(e) => setSeverity(e.target.value as SeverityLevel)}
                required
              >
                <option value="mild">Mild</option>
                <option value="moderate">Moderate</option>
                <option value="severe">Severe</option>
              </Select>

              <Textarea
                label="Treatment Plan"
                rows={4}
                value={treatmentPlan}
                onChange={(e) => setTreatmentPlan(e.target.value)}
                placeholder="Prescribed creams, dosage, skincare routine, follow-up interval..."
                required
              />

              <Textarea
                label="Doctor Notes"
                rows={4}
                value={doctorNotes}
                onChange={(e) => setDoctorNotes(e.target.value)}
                placeholder="Triggers to avoid, warning signs, additional advice..."
              />

              <div className="flex justify-end gap-3 pt-2">
                <Link to="/doctor/cases">
                  <Button variant="outline">Cancel</Button>
                </Link>
                <Button
                  type="submit"
                  variant="doctor"
                  loading={saving}
                  icon={<Save className="w-4 h-4" />}
                >
                  Submit Consultation
                </Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
