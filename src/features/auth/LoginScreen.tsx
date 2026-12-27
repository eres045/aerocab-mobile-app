import { ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useRiderAuth } from '../../context/RiderAuthContext';
import { riderApi } from '../../services/riderApi';

interface LoginScreenProps {
  onBack: () => void;
  onSuccess: () => void;
}

export function LoginScreen({ onBack, onSuccess }: LoginScreenProps) {
  const { setSession } = useRiderAuth();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+91');
  const [otp, setOtp] = useState('');
  const [devHint, setDevHint] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await riderApi.sendOtp(phone.trim());
      if (res.devOtp) setDevHint(res.devOtp);
      setStep('otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await riderApi.verifyOtp(phone.trim(), otp.trim(), name.trim() || undefined);
      setSession(res.token, res.user);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full flex-col bg-canvas p-6 text-ink">
      <button
        type="button"
        onClick={step === 'otp' ? () => setStep('phone') : onBack}
        className="mt-6 flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>

      <div className="mt-8">
        <img
          src="/images/aerocab-logo.png"
          alt="AeroCab"
          className="mb-5 h-10 w-auto object-contain"
        />
        <h2 className="text-[28px] font-bold leading-tight tracking-tight">
          {step === 'phone' ? 'Sign in with phone' : 'Enter 6-digit OTP'}
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          {step === 'phone'
            ? 'Connected live to AeroCab backend + Supabase PostgreSQL.'
            : `We sent a verification code to ${phone}.`}
        </p>
      </div>

      {step === 'phone' ? (
        <form onSubmit={handleSendOtp} className="mt-8 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-500">
              Your Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ronit"
              className="h-14 w-full rounded-2xl bg-white px-4 text-sm font-medium outline-none ring-1 ring-slate-200 focus:ring-2 focus:ring-ink"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-500">
              Mobile Number
            </label>
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+919876543210"
              className="h-14 w-full rounded-2xl bg-white px-4 text-sm font-medium outline-none ring-1 ring-slate-200 focus:ring-2 focus:ring-ink"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-ink text-sm font-bold text-white shadow-lg transition-transform active:scale-[0.98] disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Send OTP
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="mt-8 space-y-4">
          <input
            required
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            placeholder="123456"
            className="h-14 w-full rounded-2xl bg-white px-4 text-center text-xl font-bold tracking-[0.4em] outline-none ring-1 ring-slate-200 focus:ring-2 focus:ring-ink"
          />
          {devHint ? (
            <p className="rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-700">
              Dev OTP: <strong>{devHint}</strong>
            </p>
          ) : (
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              SMS OTP delivery is configured on the live backend (`OTP_DEV_ECHO=false`).
            </p>
          )}

          {error && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || otp.length !== 6}
            className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-ink text-sm font-bold text-white shadow-lg transition-transform active:scale-[0.98] disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Verify &amp; Continue
          </button>
        </form>
      )}

      <div className="mt-auto pt-6 text-center">
        <button
          type="button"
          onClick={onSuccess}
          className="text-xs font-semibold text-slate-500 underline-offset-4 hover:text-ink hover:underline"
        >
          Browse home screen without signing in
        </button>
      </div>
    </div>
  );
}
