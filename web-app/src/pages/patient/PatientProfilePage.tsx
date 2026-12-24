import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, Save } from 'lucide-react';
import { profileService } from '../../services/profileService';
import { useToast } from '../../store/ToastContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { ErrorBanner, Skeleton } from '../../components/ui/Feedback';
import { getErrorMessage, getInitials, resolveMediaUrl } from '../../utils/media';

export default function PatientProfilePage() {
  const { showToast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [medicalHistory, setMedicalHistory] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [newImage, setNewImage] = useState<File | null>(null);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const p = await profileService.getPatientProfile();
      setFullName(p.full_name || '');
      setEmail(p.email || '');
      setPhone(p.phone || '');
      setAge(p.age != null ? String(p.age) : '');
      setGender(p.gender || '');
      setMedicalHistory(p.medical_history || '');
      setAvatarUrl(resolveMediaUrl(p.profile_image));
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load profile.'));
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
      fd.append('full_name', fullName.trim());
      fd.append('phone', phone.trim());
      if (age) fd.append('age', age);
      if (gender) fd.append('gender', gender);
      fd.append('medical_history', medicalHistory.trim());
      if (newImage) fd.append('image', newImage);

      const updated = await profileService.updatePatientProfile(fd);
      setAvatarUrl(resolveMediaUrl(updated.profile_image) || avatarUrl);
      setNewImage(null);
      showToast('Profile updated successfully.', 'success');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update profile.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#1A1A2E]">Patient Profile</h2>
        <p className="text-sm text-[#757575] mt-1">
          Keep your personal and medical background up to date for better consultations.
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
                <div className="w-20 h-20 rounded-2xl bg-[#F3E5F5] text-[#6200EA] flex items-center justify-center text-xl font-extrabold">
                  {getInitials(fullName || email)}
                </div>
              )}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-[#8C45FF] text-white flex items-center justify-center shadow-md hover:bg-[#7732eb]"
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
              <h3 className="text-lg font-bold text-[#1A1A2E]">{fullName || 'Patient'}</h3>
              <p className="text-sm text-[#757575]">{email}</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <Input label="Email" value={email} disabled />
            <Input
              label="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 9876543210"
            />
            <Input
              label="Age"
              type="number"
              min={1}
              max={120}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="25"
            />
            <Select label="Gender" value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Others">Others</option>
            </Select>
          </div>

          <Textarea
            label="Medical History"
            rows={4}
            value={medicalHistory}
            onChange={(e) => setMedicalHistory(e.target.value)}
            placeholder="Allergies, previous skin conditions, current medications..."
          />

          <div className="flex justify-end">
            <Button type="submit" loading={saving} icon={<Save className="w-4 h-4" />}>
              Save Changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
