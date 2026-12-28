import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useState } from 'react';

interface EmailStepProps {
  initialEmail?: string;
  onBack: () => void;
  onSkip: () => void;
  onSubmit: (email: string) => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function EmailStep({
  initialEmail = '',
  onBack,
  onSkip,
  onSubmit,
}: EmailStepProps) {
  const [email, setEmail] = useState(initialEmail);
  const trimmed = email.trim();
  const isValid = EMAIL_RE.test(trimmed);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!isValid) return;
    onSubmit(trimmed);
  };

  return (
    <div className="flex h-full flex-col justify-between bg-white px-5 pb-6 pt-12 text-[#141920]">
      <div>
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-[22px] font-semibold leading-[1.3] tracking-[-0.02em] text-[#141920]">
            Enter your email address
          </h1>
          <button
            type="button"
            onClick={onSkip}
            className="shrink-0 pt-1 text-[13px] font-semibold text-slate-500 hover:text-[#141920]"
          >
            Skip
          </button>
        </div>
        <p className="mt-1.5 text-[14px] leading-relaxed text-slate-500">
          Add your email to aid in account recovery
        </p>

        <form onSubmit={handleSubmit} className="mt-6">
          <label
            htmlFor="aerocab-email"
            className="mb-2 block text-[14px] font-medium text-[#141920]"
          >
            Email
          </label>
          <input
            id="aerocab-email"
            type="email"
            autoComplete="email"
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="h-12 w-full rounded-xl bg-[#F2F3F5] px-4 text-[15px] font-medium text-[#141920] placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:ring-2 focus:ring-[#141920]"
          />
        </form>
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
          disabled={!isValid}
          onClick={() => handleSubmit()}
          className={`inline-flex h-12 items-center gap-2 rounded-full px-5 text-[14px] font-semibold transition-all ${
            isValid
              ? 'bg-[#141920] text-white active:scale-[0.98]'
              : 'bg-[#F2F3F5] text-slate-400'
          }`}
        >
          <span>Next</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
