import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ClipboardList } from 'lucide-react';
import { doctorService } from '../../services/doctorService';
import { useDebounce } from '../../hooks/useDebounce';
import type { DoctorPatientCase } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { SeverityBadge } from '../../components/ui/Badge';
import { EmptyState, ErrorBanner, Skeleton } from '../../components/ui/Feedback';
import { formatDate, getErrorMessage, getInitials, resolveMediaUrl } from '../../utils/media';

export default function DoctorCasesPage() {
  const [cases, setCases] = useState<DoctorPatientCase[]>([]);
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');
  const debouncedSearch = useDebounce(search, 250);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCases = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await doctorService.getPatientCases();
      setCases(res);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load patient cases.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCases();
  }, [loadCases]);

  const q = debouncedSearch.trim().toLowerCase();
  const filtered = cases.filter((c) => {
    const matchSeverity =
      severityFilter === 'all' || c.severity.toLowerCase() === severityFilter;
    const matchQuery =
      !q ||
      c.patient_name.toLowerCase().includes(q) ||
      c.symptoms.toLowerCase().includes(q);
    return matchSeverity && matchQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#1A1A2E]">Patient Cases</h2>
          <p className="text-sm text-[#757575] mt-1">
            Review assigned skin consultations and submit diagnoses.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="w-full sm:w-64">
            <Input
              placeholder="Search patient or symptoms..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
          <div className="inline-flex rounded-xl bg-white p-1 border border-slate-200">
            {['all', 'mild', 'moderate', 'severe'].map((level) => (
              <button
                key={level}
                onClick={() => setSeverityFilter(level)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                  severityFilter === level
                    ? 'bg-[#06B6D4] text-white'
                    : 'text-[#757575] hover:text-[#1A1A2E]'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadCases} />}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-2xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ClipboardList className="w-6 h-6" />}
            title="No matching patient cases"
            description="Adjust your search filter or check back when new patient consultations arrive."
          />
        </Card>
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr className="text-left text-xs font-semibold text-[#757575] uppercase tracking-wider">
                  <th className="py-3.5 px-5">Patient</th>
                  <th className="py-3.5 px-5">Symptoms</th>
                  <th className="py-3.5 px-5">Severity</th>
                  <th className="py-3.5 px-5">Date</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((c) => {
                  const avatar = resolveMediaUrl(c.patient_image);
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          {avatar ? (
                            <img
                              src={avatar}
                              alt={c.patient_name}
                              loading="lazy"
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
                              {c.patient_age ? `Age ${c.patient_age}` : 'Age N/A'} • #{c.id}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-[#757575] max-w-sm truncate">
                        {c.symptoms}
                      </td>
                      <td className="py-3.5 px-5">
                        <SeverityBadge severity={c.severity} />
                      </td>
                      <td className="py-3.5 px-5 text-xs text-[#757575] whitespace-nowrap">
                        {formatDate(c.created_at)}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <Link to={`/doctor/cases/${c.id}`}>
                          <Button variant="doctor" size="sm">
                            Review Case
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
