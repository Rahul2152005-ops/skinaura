import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, Save } from 'lucide-react';
import { profileService } from '../../services/profileService';
import { useToast } from '../../store/ToastContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { ErrorBanner, Skeleton } from '../../components/ui/Feedback';
import { getErrorMessage, getInitials, resolveMediaUrl } from '../../utils/media';

export default function DoctorProfilePage() {
  const { showToast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [newImage, setNewImage] = useState<File | null>(null);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const p = await profileService.getDoctorProfile();
      setFullName(p.full_name || '');
      setEmail(p.email || '');
      setPhone(p.phone || '');
      setAvatarUrl(resolveMediaUrl(p.profile_image));
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load doctor profile.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleImagePick = (file?: File | null) => {
    if (!file) return;
    setNewImage(file);
    setAvatarUrl(URL.createObjectURL(file));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('phone', phone.trim());
      if (newImage) fd.append('profile_image', newImage);

      const updated = await profileService.updateDoctorProfile(fd);
      setAvatarUrl(resolveMediaUrl(updated.profile_image) || avatarUrl);
      setNewImage(null);
      showToast('Doctor profile updated successfully.', 'success');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update doctor profile.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#1A1A2E]">Doctor Profile</h2>
        <p className="text-sm text-[#757575] mt-1">
          Update your contact phone number and profile photo.
        </p>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadProfile} />}

      <Card padding="lg">
        <form onSubmit={handleSave} className="space-y-6">
          <div className="flex items-center gap-5">
            <div className="relative">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={fullName}
                  className="w-20 h-20 rounded-2xl object-cover border border-slate-200"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-cyan-50 text-[#0891b2] flex items-center justify-center text-xl font-extrabold">
                  {getInitials(fullName || email)}
                </div>
              )}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-[#06B6D4] text-white flex items-center justify-center shadow-md hover:bg-[#0891b2]"
                aria-label="Change profile photo"
              >
                <Camera className="w-4 h-4" />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImagePick(e.target.files?.[0])}
              />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#1A1A2E]">{fullName || 'Doctor'}</h3>
              <p className="text-sm text-[#757575]">{email}</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              value={fullName}
              disabled
              helperText="Managed on your account record"
            />
            <Input label="Email" value={email} disabled />
          </div>

          <Input
            label="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 9876543210"
          />

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="doctor"
              loading={saving}
              icon={<Save className="w-4 h-4" />}
            >
              Save Changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
