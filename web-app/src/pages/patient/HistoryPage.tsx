import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Eye, ScanLine, CalendarPlus, Search } from 'lucide-react';
import { scanService } from '../../services/scanService';
import { consultationService } from '../../services/consultationService';
import { useToast } from '../../store/ToastContext';
import { useDebounce } from '../../hooks/useDebounce';
import type { ConsultationHistoryItem, SkinScan } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { ConfirmDialog } from '../../components/ui/Modal';
import { EmptyState, ErrorBanner, Skeleton } from '../../components/ui/Feedback';
import { formatDateTime, getErrorMessage, resolveMediaUrl } from '../../utils/media';

type Tab = 'scans' | 'consultations';

export default function HistoryPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<Tab>('scans');
  const [scans, setScans] = useState<SkinScan[]>([]);
  const [consultations, setConsultations] = useState<ConsultationHistoryItem[]>([]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 250);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<{ type: Tab; id: number } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [scansRes, consRes] = await Promise.all([
        scanService.getScanHistory(),
        consultationService.getHistory(),
      ]);
      setScans(scansRes);
      setConsultations(consRes);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load history.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === 'scans') {
        await scanService.deleteScan(deleteTarget.id);
        setScans((prev) => prev.filter((s) => s.id !== deleteTarget.id));
        showToast('Scan deleted successfully.', 'success');
      } else {
        await consultationService.deleteConsultation(deleteTarget.id);
        setConsultations((prev) => prev.filter((c) => c.id !== deleteTarget.id));
        showToast('Consultation deleted successfully.', 'success');
      }
      setDeleteTarget(null);
    } catch (err) {
      showToast(getErrorMessage(err, 'Could not delete record.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const q = debouncedSearch.trim().toLowerCase();
  const filteredScans = scans.filter(
    (s) =>
      !q ||
      (s.disease_name || '').toLowerCase().includes(q) ||
      (s.symptoms || '').toLowerCase().includes(q)
  );
  const filteredConsultations = consultations.filter(
    (c) =>
      !q ||
      c.doctor_name.toLowerCase().includes(q) ||
      c.status.toLowerCase().includes(q) ||
      c.date.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#1A1A2E]">Health History</h2>
          <p className="text-sm text-[#757575] mt-1">
            Review your previous skin scans and booked dermatology consultations.
          </p>
        </div>
        <div className="w-full sm:w-72">
          <Input
            placeholder="Search records..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex rounded-xl bg-white p-1 border border-slate-200/80">
        <button
          onClick={() => setTab('scans')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
            tab === 'scans'
              ? 'bg-[#8C45FF] text-white'
              : 'text-[#757575] hover:text-[#1A1A2E]'
          }`}
        >
          Skin Scans ({scans.length})
        </button>
        <button
          onClick={() => setTab('consultations')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
            tab === 'consultations'
              ? 'bg-[#8C45FF] text-white'
              : 'text-[#757575] hover:text-[#1A1A2E]'
          }`}
        >
          Consultations ({consultations.length})
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadAll} />}

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <Skeleton className="h-44 w-full mb-3" />
              <Skeleton className="h-5 w-32 mb-2" />
              <Skeleton className="h-4 w-24" />
            </Card>
          ))}
        </div>
      ) : tab === 'scans' ? (
        filteredScans.length === 0 ? (
          <Card>
            <EmptyState
              icon={<ScanLine className="w-6 h-6" />}
              title="No skin scans found"
              description="Upload your first skin scan to start tracking changes over time."
              action={
                <Link to="/patient/scan">
                  <Button icon={<ScanLine className="w-4 h-4" />}>Upload Scan</Button>
                </Link>
              }
            />
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredScans.map((scan) => {
              const img = resolveMediaUrl(scan.image_url);
              return (
                <Card key={scan.id} padding="none" className="overflow-hidden flex flex-col">
                  <div className="h-48 bg-slate-100 relative overflow-hidden">
                    {img ? (
                      <img
                        src={img}
                        alt={scan.disease_name || 'Skin scan'}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                        <ScanLine className="w-8 h-8" />
                      </div>
                    )}
                    {scan.confidence != null && (
                      <span className="absolute top-3 right-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-[#6200EA] shadow-sm">
                        {scan.confidence.toFixed(1)}%
                      </span>
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="text-base font-bold text-[#1A1A2E]">
                        {scan.disease_name || `Scan #${scan.id}`}
                      </h3>
                      <Badge variant="purple">{scan.status}</Badge>
                    </div>
                    <p className="text-xs text-[#757575] mb-2">
                      {formatDateTime(scan.created_at)}
                    </p>
                    {scan.description && (
                      <p className="text-xs text-[#757575] line-clamp-2 mb-4">
                        {scan.description}
                      </p>
                    )}
                    <div className="mt-auto flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                      <Link
                        to={`/patient/consultations/book?scan=${scan.id}`}
                        className="text-xs font-semibold text-[#8C45FF] hover:underline"
                      >
                        Consult Doctor
                      </Link>
                      <button
                        onClick={() => setDeleteTarget({ type: 'scans', id: scan.id })}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
                        aria-label={`Delete scan ${scan.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )
      ) : filteredConsultations.length === 0 ? (
        <Card>
          <EmptyState
            icon={<CalendarPlus className="w-6 h-6" />}
            title="No consultations found"
            description="Book a consultation with a dermatologist to review your skin scans."
            action={
              <Link to="/patient/consultations/book">
                <Button icon={<CalendarPlus className="w-4 h-4" />}>Book Consultation</Button>
              </Link>
            }
          />
        </Card>
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr className="text-left text-xs font-semibold text-[#757575] uppercase tracking-wider">
                  <th className="py-3.5 px-5">Case ID</th>
                  <th className="py-3.5 px-5">Doctor</th>
                  <th className="py-3.5 px-5">Type</th>
                  <th className="py-3.5 px-5">Date</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredConsultations.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-5 font-mono text-xs text-[#757575]">#{c.id}</td>
                    <td className="py-3.5 px-5 font-semibold text-[#1A1A2E]">{c.doctor_name}</td>
                    <td className="py-3.5 px-5 capitalize text-[#757575]">{c.consultation_type}</td>
                    <td className="py-3.5 px-5 text-[#757575]">{c.date}</td>
                    <td className="py-3.5 px-5">
                      <Badge variant={c.status === 'Completed' ? 'teal' : 'amber'}>
                        {c.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-2">
                        <Link to={`/patient/cases/${c.id}`}>
                          <Button variant="secondary" size="sm" icon={<Eye className="w-3.5 h-3.5" />}>
                            View
                          </Button>
                        </Link>
                        <button
                          onClick={() => setDeleteTarget({ type: 'consultations', id: c.id })}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
                          aria-label={`Delete consultation ${c.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={deleteTarget?.type === 'scans' ? 'Delete skin scan?' : 'Delete consultation?'}
        description="This action cannot be undone and removes the record from your SkinAura account."
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
