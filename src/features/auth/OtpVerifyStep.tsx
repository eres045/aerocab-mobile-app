import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface OtpVerifyStepProps {
  phone: string;
  devHint: string;
  loading: boolean;
  error: string;
  onBack: () => void;
  onResend: () => Promise<void>;
  onSubmit: (otp: string, name?: string) => Promise<void>;
}

const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;

export function OtpVerifyStep({
  phone,
  devHint,
  loading,
  error,
  onBack,
  onResend,
  onSubmit,
}: OtpVerifyStepProps) {
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [activeIndex, setActiveIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [resending, setResending] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [secondsLeft]);

  const code = digits.join('');
  const isComplete = code.length === OTP_LENGTH && !digits.includes('');

  const handleChange = (index: number, raw: string) => {
    const clean = raw.replace(/\D/g, '');
    if (!clean) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      return;
    }

    const next = [...digits];
    let cursor = index;
    for (const ch of clean) {
      if (cursor >= OTP_LENGTH) break;
      next[cursor] = ch;
      cursor += 1;
    }
    setDigits(next);
    const focusIdx = Math.min(cursor, OTP_LENGTH - 1);
    setActiveIndex(focusIdx);
    inputRefs.current[focusIdx]?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      const next = [...digits];
      next[index - 1] = '';
      setDigits(next);
      setActiveIndex(index - 1);
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === 'ArrowLeft' && index > 0) {
      setActiveIndex(index - 1);
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      setActiveIndex(index + 1);
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleResend = async () => {
    if (secondsLeft > 0 || resending) return;
    setResending(true);
    try {
      await onResend();
      setSecondsLeft(RESEND_SECONDS);
    } finally {
      setResending(false);
    }
  };

  const handleNext = () => {
    if (!isComplete || loading) return;
    void onSubmit(code);
  };

  const formattedTimer = `0:${String(secondsLeft).padStart(2, '0')}`;

  return (
    <div className="flex h-full flex-col justify-between bg-white px-5 pb-6 pt-12 text-[#141920]">
      <div>
        <h1 className="text-[22px] font-semibold leading-[1.3] tracking-[-0.02em] text-[#141920]">
          Enter the {OTP_LENGTH}-digit code sent to you at{' '}
          <span className="whitespace-nowrap">{phone}.</span>
        </h1>

        {/* Responsive 6-box OTP row */}
        <div className="mt-6 grid grid-cols-6 gap-2 sm:gap-2.5">
          {digits.map((digit, i) => {
            const focused = activeIndex === i;
            return (
              <input
                key={i}
                ref={(el) => {
                  inputRefs.current[i] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={i === 0 ? 'one-time-code' : 'off'}
                maxLength={OTP_LENGTH}
                value={digit}
                aria-label={`Digit ${i + 1}`}
                onFocus={() => setActiveIndex(i)}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                className={`aspect-square w-full rounded-xl text-center text-xl font-semibold outline-none transition-all ${
                  focused
                    ? 'border-2 border-[#141920] bg-white'
                    : 'border border-transparent bg-[#F2F3F5] text-[#141920]'
                }`}
              />
            );
          })}
        </div>

        {/* Resend countdown pill */}
        <div className="mt-5">
          <button
            type="button"
            disabled={secondsLeft > 0 || resending}
            onClick={handleResend}
            className={`inline-flex items-center rounded-full px-4 py-2 text-[13px] font-medium transition-colors ${
              secondsLeft > 0
                ? 'bg-[#F2F3F5] text-slate-400'
                : 'bg-[#F2F3F5] text-[#141920] hover:bg-[#E7E9ED]'
            }`}
          >
            {resending
              ? 'Sending new code...'
              : secondsLeft > 0
                ? `I didn't receive a code (${formattedTimer})`
                : "I didn't receive a code — Resend"}
          </button>
        </div>

        {devHint && (
          <p className="mt-4 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
            Dev OTP: <strong>{devHint}</strong>
          </p>
        )}

        {error && (
          <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
            {error}
          </p>
        )}
      </div>

      {/* Bottom navigation bar: circular back arrow + Next pill */}
      <div className="flex items-center justify-between pt-4">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F2F3F5] text-[#141920] transition-colors hover:bg-[#E7E9ED]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          disabled={!isComplete || loading}
          onClick={handleNext}
          className={`inline-flex h-12 items-center gap-2 rounded-full px-5 text-[14px] font-semibold transition-all ${
            isComplete && !loading
              ? 'bg-[#141920] text-white active:scale-[0.98]'
              : 'bg-[#F2F3F5] text-slate-400'
          }`}
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <span>Next</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
