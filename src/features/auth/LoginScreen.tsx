import { ArrowLeft, ChevronDown, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useRiderAuth } from '../../context/RiderAuthContext';
import { riderApi } from '../../services/riderApi';
import { EmailStep } from './EmailStep';
import { NameStep } from './NameStep';
import { NotificationsStep } from './NotificationsStep';
import { OtpVerifyStep } from './OtpVerifyStep';
import { TermsStep } from './TermsStep';

interface LoginScreenProps {
  onBack: () => void;
  onSuccess: () => void;
}

const COUNTRIES = [
  { code: '+91', flag: '🇮🇳', label: 'India' },
  { code: '+971', flag: '🇦🇪', label: 'UAE' },
  { code: '+1', flag: '🇺🇸', label: 'US' },
  { code: '+44', flag: '🇬🇧', label: 'UK' },
];

export function LoginScreen({ onBack, onSuccess }: LoginScreenProps) {
  const { setSession, saveProfile } = useRiderAuth();
  const [step, setStep] = useState<'phone' | 'otp' | 'email' | 'name' | 'terms' | 'notifications'>('phone');
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [showCountries, setShowCountries] = useState(false);
  const [phoneDigits, setPhoneDigits] = useState('');
  const [devHint, setDevHint] = useState('');
  const [socialNotice, setSocialNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fullPhone = `${country.code}${phoneDigits.replace(/\D/g, '')}`;

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phoneDigits.replace(/\D/g, '');
    if (digits.length < 7) {
      setError('Enter a valid mobile number.');
      return;
    }
    setError('');
    setSocialNotice('');
    setLoading(true);
    try {
      const res = await riderApi.sendOtp(fullPhone);
      if (res.devOtp) setDevHint(res.devOtp);
      setStep('otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (otp: string, name?: string) => {
    setError('');
    setLoading(true);
    try {
      const res = await riderApi.verifyOtp(fullPhone, otp.trim(), name?.trim() || undefined);
      setSession(res.token, res.user);
      if (!res.user.email) {
        setStep('email');
      } else if (!res.user.name || res.user.name.toLowerCase().startsWith('rider')) {
        setStep('name');
      } else {
        onSuccess();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError('');
    const res = await riderApi.sendOtp(fullPhone);
    if (res.devOtp) setDevHint(res.devOtp);
  };

  if (step === 'notifications') {
    return <NotificationsStep onContinue={onSuccess} />;
  }

  if (step === 'terms') {
    return (
      <TermsStep
        onBack={() => setStep('name')}
        onAccept={() => {
          try {
            window.localStorage.setItem('aerocab_terms_accepted', 'true');
            const alreadyPrompted =
              window.localStorage.getItem('aerocab_notifications_prompted') === 'true';
            if (alreadyPrompted) {
              onSuccess();
              return;
            }
          } catch {
            // ignore storage errors
          }
          setStep('notifications');
        }}
      />
    );
  }

  if (step === 'name') {
    return (
      <NameStep
        onBack={() => setStep('email')}
        onSubmit={(first, last) => {
          const fullName = [first, last].filter(Boolean).join(' ');
          void saveProfile({ name: fullName }).catch(() => {});
          const alreadyAccepted = window.localStorage.getItem('aerocab_terms_accepted') === 'true';
          if (alreadyAccepted) {
            onSuccess();
          } else {
            setStep('terms');
          }
        }}
      />
    );
  }

  if (step === 'email') {
    return (
      <EmailStep
        onBack={() => setStep('otp')}
        onSkip={() => setStep('name')}
        onSubmit={(email) => {
          void saveProfile({ email }).catch(() => {});
          setStep('name');
        }}
      />
    );
  }

  if (step === 'otp') {
    return (
      <OtpVerifyStep
        phone={fullPhone}
        devHint={devHint}
        loading={loading}
        error={error}
        onBack={() => {
          setError('');
          setStep('phone');
        }}
        onResend={handleResendOtp}
        onSubmit={handleVerifyOtp}
      />
    );
  }

  return (
    <div className="flex h-full flex-col justify-between bg-white px-5 pb-6 pt-12 text-[#141920]">
      <div>
            <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#141920]">
              Enter your mobile number
            </h1>

            <form onSubmit={handleSendOtp} className="mt-4 space-y-3.5">
              <div className="relative flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowCountries((v) => !v)}
                  className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-[#F2F3F5] px-3.5 text-sm font-medium text-[#141920]"
                  aria-label="Select country code"
                >
                  <span className="text-lg leading-none">{country.flag}</span>
                  <ChevronDown className="h-4 w-4 text-slate-600" />
                </button>

                {showCountries && (
                  <div className="absolute left-0 top-14 z-30 w-40 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                    {COUNTRIES.map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => {
                          setCountry(c);
                          setShowCountries(false);
                        }}
                        className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm hover:bg-[#F2F3F5]"
                      >
                        <span>{c.flag}</span>
                        <span className="font-medium">{c.label}</span>
                        <span className="ml-auto text-xs text-slate-500">{c.code}</span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex h-12 flex-1 items-center rounded-xl border-[1.5px] border-[#141920] bg-white px-3.5 focus-within:ring-2 focus-within:ring-[#141920]/15">
                  <span className="mr-2 text-[15px] font-medium text-[#141920]">
                    {country.code}
                  </span>
                  <input
                    required
                    type="tel"
                    inputMode="numeric"
                    value={phoneDigits}
                    onChange={(e) => setPhoneDigits(e.target.value.replace(/[^\d\s]/g, ''))}
                    placeholder="Mobile number"
                    className="w-full bg-transparent text-[15px] font-medium text-[#141920] placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              {error && (
                <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#141920] text-[15px] font-semibold text-white transition-transform active:scale-[0.99] disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Continue
              </button>
            </form>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
              <div className="h-px flex-1 bg-slate-200" />
              <span>or</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            {/* Clean social sign-in buttons */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setSocialNotice('Google sign-in will be enabled once OAuth keys are added.')}
                className="flex h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-[#F2F3F5] text-[14px] font-semibold text-[#141920] transition-colors hover:bg-[#E7E9ED]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12S6.8 21.5 12 21.5c6.9 0 9.1-4.8 9.1-7.3 0-.5-.1-.9-.1-1.3H12z"
                  />
                </svg>
                Continue with Google
              </button>

              <button
                type="button"
                onClick={() => setSocialNotice('Apple sign-in will be enabled once OAuth keys are added.')}
                className="flex h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-[#F2F3F5] text-[14px] font-semibold text-[#141920] transition-colors hover:bg-[#E7E9ED]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M16.36 12.64c-.02-2.1 1.72-3.12 1.8-3.17-.98-1.43-2.51-1.63-3.06-1.65-1.3-.13-2.54.76-3.2.76-.66 0-1.69-.74-2.77-.72-1.43.02-2.75.83-3.48 2.11-1.48 2.57-.38 6.38 1.07 8.47.71 1.02 1.55 2.17 2.66 2.13 1.07-.04 1.47-.69 2.77-.69 1.29 0 1.66.69 2.78.67 1.15-.02 1.88-1.04 2.58-2.07.81-1.19 1.15-2.34 1.17-2.4-.03-.01-2.3-.88-2.32-3.48zM14.26 6.45c.59-.71.98-1.7.87-2.69-.85.03-1.87.56-2.48 1.27-.54.63-1.02 1.64-.89 2.6.94.07 1.91-.48 2.5-1.18z" />
                </svg>
                Continue with Apple
              </button>
            </div>

            {socialNotice && (
              <p className="mt-3 rounded-xl bg-slate-100 px-3 py-2 text-[11.5px] font-medium text-slate-600">
                {socialNotice}
              </p>
            )}

            <p className="mt-5 text-[11.5px] leading-relaxed text-slate-500">
              By proceeding, you consent to receive SMS OTP verification messages from AeroCab to the number provided.
            </p>
      </div>

      {/* Bottom bar: circular back arrow (matches reference) + guest link */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F2F3F5] text-[#141920] transition-colors hover:bg-[#E7E9ED]"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onSuccess}
            className="text-xs font-semibold text-slate-500 underline-offset-4 hover:text-[#141920] hover:underline"
          >
            Continue as guest
          </button>
        </div>

        <p className="text-[11px] leading-relaxed text-slate-400">
          By continuing, you agree to AeroCab&apos;s{' '}
          <span className="underline">Terms of Service</span> and{' '}
          <span className="underline">Privacy Policy</span>.
        </p>
      </div>
    </div>
  );
}
