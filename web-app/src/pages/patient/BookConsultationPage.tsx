import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CalendarPlus, CheckCircle2, ScanLine } from 'lucide-react';
import { consultationService } from '../../services/consultationService';
import { scanService } from '../../services/scanService';
import { useToast } from '../../store/ToastContext';
import type { DoctorSummary, SeverityLevel, SkinScan } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { EmptyState, ErrorBanner, Skeleton } from '../../components/ui/Feedback';
import { formatDate, getErrorMessage, resolveMediaUrl } from '../../utils/media';

const TIME_SLOTS = ['09:00', '10:00', '11:30', '14:00', '15:30', '17:00'];

export default function BookConsultationPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [doctors, setDoctors] = useState<DoctorSummary[]>([]);
  const [scans, setScans] = useState<SkinScan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [doctorId, setDoctorId] = useState(searchParams.get('doctor') || '');
  const [scanId, setScanId] = useState(searchParams.get('scan') || '');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState(TIME_SLOTS[1]);
  const [bodyArea, setBodyArea] = useState('');
  const [severity, setSeverity] = useState<SeverityLevel>('mild');
  const [symptoms, setSymptoms] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadOptions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [docsRes, scansRes] = await Promise.all([
        consultationService.listDoctors(),
        scanService.getScanHistory(),
      ]);
      setDoctors(docsRes);
      setScans(scansRes);
      if (!doctorId && docsRes.length > 0) setDoctorId(String(docsRes[0].id));
      if (!scanId && scansRes.length > 0) setScanId(String(scansRes[0].id));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load doctors and scans.'));
    } finally {
      setLoading(false);
    }
  }, [doctorId, scanId]);

  useEffect(() => {
    loadOptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorId || !scanId || !date || !time || !bodyArea.trim() || !symptoms.trim()) {
      showToast('Please complete all required fields.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await consultationService.createConsultation({
        doctor: Number(doctorId),
        scan: Number(scanId),
        consultation_type: 'chat',
        date,
        time,
        body_area: bodyArea.trim(),
        symptoms: symptoms.trim(),
        severity,
      });
      showToast('Consultation booked successfully!', 'success');
      navigate('/patient/history');
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not book consultation.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#1A1A2E]">Book a Consultation</h2>
        <p className="text-sm text-[#757575] mt-1">
          Attach one of your skin scans and schedule a review with a registered dermatologist.
        </p>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadOptions} />}

      {scans.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ScanLine className="w-6 h-6" />}
            title="Upload a skin scan first"
            description="Every consultation requires an attached skin scan so your dermatologist can accurately review your condition."
            action={
              <Link to="/patient/scan">
                <Button icon={<ScanLine className="w-4 h-4" />}>Go to Skin Scan</Button>
              </Link>
            }
          />
        </Card>
      ) : (
        <Card padding="lg">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-4">
              <Select
                label="Select Dermatologist"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                required
              >
                {doctors.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.full_name} ({doc.email})
                  </option>
                ))}
              </Select>

              <Select
                label="Severity Level"
                value={severity}
                onChange={(e) => setSeverity(e.target.value as SeverityLevel)}
                required
              >
                <option value="mild">Mild</option>
                <option value="moderate">Moderate</option>
                <option value="severe">Severe</option>
              </Select>
            </div>

            {/* Scan Picker */}
            <div>
              <label className="block text-sm font-medium text-[#1A1A2E] mb-2">
                Attach Skin Scan
              </label>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-60 overflow-y-auto pr-1">
                {scans.map((scan) => {
                  const selected = String(scan.id) === scanId;
                  const img = resolveMediaUrl(scan.image_url);
                  return (
                    <button
                      type="button"
                      key={scan.id}
                      onClick={() => setScanId(String(scan.id))}
                      className={`text-left rounded-xl border p-2.5 transition-all flex items-center gap-3 ${
                        selected
                          ? 'border-[#8C45FF] bg-[#F3E5F5]/60 ring-2 ring-[#8C45FF]/15'
                          : 'border-slate-200 hover:border-purple-200 bg-white'
                      }`}
                    >
                      {img ? (
                        <img
                          src={img}
                          alt={scan.disease_name || 'Scan'}
                          className="w-12 h-12 rounded-lg object-cover shrink-0 border border-slate-100"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-slate-100 shrink-0" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#1A1A2E] truncate">
                          {scan.disease_name || `Scan #${scan.id}`}
                        </p>
                        <p className="text-[11px] text-[#757575]">{formatDate(scan.created_at)}</p>
                      </div>
                      {selected && (
                        <CheckCircle2 className="w-4 h-4 text-[#8C45FF] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Preferred Date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
              <Input
                label="Affected Body Area"
                type="text"
                value={bodyArea}
                onChange={(e) => setBodyArea(e.target.value)}
                placeholder="e.g. Face, Forearm, Neck"
                required
              />
            </div>

            {/* Time Slots */}
            <div>
              <label className="block text-sm font-medium text-[#1A1A2E] mb-2">
                Preferred Time Slot
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {TIME_SLOTS.map((slot) => (
                  <button
                    type="button"
                    key={slot}
                    onClick={() => setTime(slot)}
                    className={`py-2 rounded-xl border text-xs font-semibold transition-all ${
                      time === slot
                        ? 'border-[#8C45FF] bg-[#8C45FF] text-white'
                        : 'border-slate-200 bg-white text-[#757575] hover:border-purple-200'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <Textarea
              label="Describe Your Symptoms"
              rows={4}
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="Mention itching, redness, duration, pain, or any creams already tried..."
              required
            />

            <div className="flex justify-end gap-3 pt-2">
              <Link to="/patient/dashboard">
                <Button variant="outline">Cancel</Button>
              </Link>
              <Button
                type="submit"
                loading={submitting}
                icon={<CalendarPlus className="w-4 h-4" />}
              >
                Confirm Consultation
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
