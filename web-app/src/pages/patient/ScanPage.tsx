import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UploadCloud,
  ScanLine,
  CheckCircle2,
  CalendarPlus,
  RotateCcw,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { scanService } from '../../services/scanService';
import { useToast } from '../../store/ToastContext';
import type { SkinScan } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { getErrorMessage, resolveMediaUrl } from '../../utils/media';

export default function ScanPage() {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<SkinScan | null>(null);

  const handleFile = (file?: File | null) => {
    setError('');
    setResult(null);
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, or WEBP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Image size must be under 10 MB.');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    setAnalyzing(true);
    setError('');
    try {
      const scan = await scanService.detectScan(selectedFile);
      setResult(scan);
      showToast('Scan uploaded and analyzed successfully!', 'success');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to analyze the image.'));
    } finally {
      setAnalyzing(false);
    }
  };

  const reset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const resultImage = resolveMediaUrl(result?.image_url) || previewUrl;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#1A1A2E]">Skin Scan Analysis</h2>
        <p className="text-sm text-[#757575] mt-1">
          Upload a clear, well-lit photo of the affected skin area. Your scan is saved directly to
          your SkinAura account.
        </p>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 flex items-start gap-3 text-xs text-amber-900">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
        <p>
          <strong>Note on current backend model:</strong> The existing Django{' '}
          <code className="font-mono">/api/scan/detect/</code> endpoint returns a baseline screening
          result and stores your photo in MySQL so you can share it with a dermatologist for a real
          clinical diagnosis.
        </p>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 flex items-center gap-2.5 text-sm text-red-700 font-medium">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {!result ? (
        <div className="grid lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => !previewUrl && fileInputRef.current?.click()}
              className={`rounded-2xl border-2 border-dashed transition-all p-6 sm:p-8 text-center ${
                dragging
                  ? 'border-[#8C45FF] bg-[#F3E5F5]/50'
                  : previewUrl
                    ? 'border-slate-200 bg-slate-50/50'
                    : 'border-slate-200 hover:border-[#8C45FF]/60 hover:bg-slate-50 cursor-pointer'
              }`}
            >
              {previewUrl ? (
                <div className="space-y-4">
                  <img
                    src={previewUrl}
                    alt="Skin preview"
                    className="max-h-72 mx-auto rounded-2xl object-contain shadow-sm border border-slate-200"
                  />
                  <div className="text-xs text-[#757575] font-medium">{selectedFile?.name}</div>
                  <div className="flex flex-wrap justify-center gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                    >
                      Change Photo
                    </Button>
                    <Button
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAnalyze();
                      }}
                      loading={analyzing}
                      icon={<ScanLine className="w-4 h-4" />}
                    >
                      {analyzing ? 'Analyzing...' : 'Analyze Skin Photo'}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="py-10 flex flex-col items-center">
                  <div className="w-16 h-16 rounded-2xl bg-[#F3E5F5] text-[#8C45FF] flex items-center justify-center mb-4">
                    <UploadCloud className="w-8 h-8" />
                  </div>
                  <p className="text-base font-bold text-[#1A1A2E]">
                    Drag & drop a skin photo here
                  </p>
                  <p className="text-xs text-[#757575] mt-1 mb-5">
                    Supports JPG, PNG, or WEBP up to 10 MB
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                  >
                    Browse Files
                  </Button>
                </div>
              )}
            </div>
          </Card>

          <Card className="lg:col-span-5 space-y-4">
            <h3 className="text-base font-bold text-[#1A1A2E]">Photo Tips for Best Results</h3>
            <ul className="space-y-3 text-sm text-[#757575]">
              {[
                'Use bright, even natural light without harsh shadows.',
                'Hold the camera steady and keep the skin area sharply in focus.',
                'Include a small margin of healthy surrounding skin for context.',
                'Avoid heavy filters or flash glare on the affected region.',
              ].map((tip) => (
                <li key={tip} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#2E7D32] shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      ) : (
        <Card padding="lg" className="space-y-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <Badge variant="teal" className="mb-2">
                <CheckCircle2 className="w-3.5 h-3.5" /> Scan Saved #{result.id}
              </Badge>
              <h3 className="text-2xl font-extrabold text-[#1A1A2E]">
                {result.disease_name || 'Analysis Complete'}
              </h3>
            </div>
            {result.confidence != null && (
              <div className="rounded-2xl bg-[#F3E5F5] px-5 py-3 text-center">
                <p className="text-xs font-semibold text-[#6200EA]">Confidence</p>
                <p className="text-2xl font-extrabold text-[#6200EA]">
                  {result.confidence.toFixed(1)}%
                </p>
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-12 gap-6">
            <div className="md:col-span-5">
              {resultImage && (
                <img
                  src={resultImage}
                  alt="Scanned skin area"
                  className="w-full rounded-2xl object-cover border border-slate-200 max-h-80"
                />
              )}
            </div>
            <div className="md:col-span-7 space-y-4">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#757575] mb-1">
                  Description
                </h4>
                <p className="text-sm text-[#1A1A2E] leading-relaxed">
                  {result.description || 'No description provided.'}
                </p>
              </div>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#757575] mb-1">
                  Common Symptoms
                </h4>
                <p className="text-sm text-[#1A1A2E] leading-relaxed">
                  {result.symptoms || 'No symptoms listed.'}
                </p>
              </div>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#757575] mb-1">
                  Suggested Care / Treatments
                </h4>
                <p className="text-sm text-[#1A1A2E] leading-relaxed">
                  {result.treatments || 'Consult a dermatologist for tailored treatment.'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={reset} icon={<RotateCcw className="w-4 h-4" />}>
              Scan Another Photo
            </Button>
            <Link to={`/patient/consultations/book?scan=${result.id}`}>
              <Button icon={<CalendarPlus className="w-4 h-4" />}>
                Book Dermatologist Consultation
              </Button>
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}
