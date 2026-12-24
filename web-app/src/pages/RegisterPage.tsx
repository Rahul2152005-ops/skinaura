import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, User, Stethoscope, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { useToast } from '../store/ToastContext';
import { BrandLogo } from '../components/ui/Feedback';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import type { UserRole } from '../types';
import { getErrorMessage } from '../utils/media';

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole: UserRole =
    searchParams.get('role') === 'doctor' ? 'doctor' : 'patient';

  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState<UserRole>(initialRole);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim() || !email.trim() || !password) {
      setError('All fields are required.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await register({
        full_name: fullName.trim(),
        email: email.trim(),
        role,
        password,
      });
      showToast('Account created successfully! Please sign in.', 'success');
      navigate('/login', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed. Please check your details.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col justify-center px-4 py-10">
      <div className="max-w-md w-full mx-auto">
        <div className="flex justify-center mb-8">
          <Link to="/">
            <BrandLogo accent={role === 'doctor' ? 'cyan' : 'purple'} />
          </Link>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 shadow-lg shadow-slate-200/50 p-7 sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-extrabold text-[#1A1A2E]">Create your account</h1>
            <p className="text-sm text-[#757575] mt-1">
              Choose your role to get started on SkinAura.
            </p>
          </div>

          {/* Role selector */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              onClick={() => setRole('patient')}
              className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition-all ${
                role === 'patient'
                  ? 'border-[#8C45FF] bg-[#F3E5F5] text-[#6200EA] ring-2 ring-[#8C45FF]/15'
                  : 'border-slate-200 bg-white text-[#757575] hover:bg-slate-50'
              }`}
            >
              <User className="w-4 h-4" />
              Patient
            </button>
            <button
              type="button"
              onClick={() => setRole('doctor')}
              className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition-all ${
                role === 'doctor'
                  ? 'border-[#06B6D4] bg-cyan-50 text-cyan-700 ring-2 ring-[#06B6D4]/15'
                  : 'border-slate-200 bg-white text-[#757575] hover:bg-slate-50'
              }`}
            >
              <Stethoscope className="w-4 h-4" />
              Doctor
            </button>
          </div>

          {error && (
            <div className="mb-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={role === 'doctor' ? 'Dr. Sarah Mitchell' : 'Your full name'}
              leftIcon={<User className="w-4 h-4" />}
              required
            />

            <Input
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              leftIcon={<Mail className="w-4 h-4" />}
              autoComplete="email"
              required
            />

            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              leftIcon={<Lock className="w-4 h-4" />}
              autoComplete="new-password"
              required
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
            />

            <Input
              label="Confirm Password"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              leftIcon={<Lock className="w-4 h-4" />}
              autoComplete="new-password"
              required
            />

            <Button
              type="submit"
              loading={loading}
              variant={role === 'doctor' ? 'doctor' : 'primary'}
              className="w-full"
              size="lg"
            >
              Create {role === 'doctor' ? 'Doctor' : 'Patient'} Account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[#757575]">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-[#8C45FF] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
