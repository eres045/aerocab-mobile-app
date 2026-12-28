import { ArrowLeft, ArrowRight, Check, ClipboardCheck } from 'lucide-react';
import { useState } from 'react';

interface TermsStepProps {
  onBack: () => void;
  onAccept: () => void;
}

export function TermsStep({ onBack, onAccept }: TermsStepProps) {
  const [agreed, setAgreed] = useState(false);
  const [docModal, setDocModal] = useState<'terms' | 'privacy' | null>(null);

  return (
    <div className="relative flex h-full flex-col justify-between bg-white px-5 pb-6 pt-14 text-[#141920]">
      <div>
        {/* Icon + Headline */}
        <div className="flex items-start gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70">
            <ClipboardCheck className="h-8 w-8 stroke-[1.8]" />
          </div>
          <h1 className="text-[24px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#141920]">
            Accept AeroCab&apos;s Terms &amp; Review Privacy Notice
          </h1>
        </div>

        {/* Body copy */}
        <p className="mt-6 text-[14px] leading-relaxed text-slate-600">
          By selecting &ldquo;I Agree&rdquo; below, I have reviewed and agree to the{' '}
          <button
            type="button"
            onClick={() => setDocModal('terms')}
            className="font-medium text-emerald-600 hover:underline"
          >
            Terms of Use
          </button>{' '}
          and acknowledge the{' '}
          <button
            type="button"
            onClick={() => setDocModal('privacy')}
            className="font-medium text-emerald-600 hover:underline"
          >
            Privacy Notice
          </button>
          . I am at least 18 years of age.
        </p>
      </div>

      {/* Bottom consent row + navigation */}
      <div className="space-y-4">
        <div className="h-px w-full bg-slate-200" />

        <button
          type="button"
          onClick={() => setAgreed((v) => !v)}
          className="flex w-full items-center justify-between py-1 text-left"
          role="checkbox"
          aria-checked={agreed}
        >
          <span className="text-[15px] font-medium text-[#141920]">I Agree</span>
          <span
            className={`flex h-6 w-6 items-center justify-center rounded-md border-2 transition-colors ${
              agreed
                ? 'border-[#141920] bg-[#141920] text-white'
                : 'border-slate-300 bg-white text-transparent'
            }`}
          >
            <Check className="h-4 w-4 stroke-[3]" />
          </span>
        </button>

        <div className="flex items-center justify-between pt-1">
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
            disabled={!agreed}
            onClick={onAccept}
            className={`inline-flex h-12 items-center gap-2 rounded-full px-5 text-[14px] font-semibold transition-all ${
              agreed
                ? 'bg-[#141920] text-white active:scale-[0.98]'
                : 'bg-[#F2F3F5] text-slate-400'
            }`}
          >
            <span>Next</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Inline modal for Terms / Privacy */}
      {docModal && (
        <div className="absolute inset-0 z-40 flex items-end bg-black/40 p-4 backdrop-blur-[2px]">
          <div className="w-full rounded-3xl bg-white p-5 shadow-2xl">
            <h2 className="text-base font-bold text-[#141920]">
              {docModal === 'terms' ? 'Terms of Use' : 'Privacy Notice'}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {docModal === 'terms'
                ? 'By using AeroCab, you agree to provide accurate pickup and contact details, follow driver safety guidelines, and settle trip fares via UPI, Wallet, or Cash.'
                : 'AeroCab collects your phone number, pickup/drop coordinates, and ride history solely to dispatch drivers, provide live tracking, and support safety & SOS requests.'}
            </p>
            <button
              type="button"
              onClick={() => setDocModal(null)}
              className="mt-4 h-11 w-full rounded-full bg-[#141920] text-sm font-semibold text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
