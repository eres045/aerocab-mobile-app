import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useState } from 'react';

interface NameStepProps {
  initialFirstName?: string;
  initialLastName?: string;
  onBack: () => void;
  onSubmit: (firstName: string, lastName: string) => void;
}

export function NameStep({
  initialFirstName = '',
  initialLastName = '',
  onBack,
  onSubmit,
}: NameStepProps) {
  const [firstName, setFirstName] = useState(initialFirstName);
  const [lastName, setLastName] = useState(initialLastName);

  const trimmedFirst = firstName.trim();
  const trimmedLast = lastName.trim();
  const isValid = trimmedFirst.length >= 1;

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!isValid) return;
    onSubmit(trimmedFirst, trimmedLast);
  };

  return (
    <div className="flex h-full flex-col justify-between bg-white px-5 pb-6 pt-12 text-[#141920]">
      <div>
        <h1 className="text-[22px] font-semibold leading-[1.3] tracking-[-0.02em] text-[#141920]">
          What&apos;s your name?
        </h1>
        <p className="mt-1.5 text-[14px] leading-relaxed text-slate-500">
          Let us know how to properly address you
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="aerocab-first-name"
              className="mb-2 block text-[14px] font-medium text-[#141920]"
            >
              First name
            </label>
            <input
              id="aerocab-first-name"
              type="text"
              autoComplete="given-name"
              autoFocus
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Enter first name"
              className="h-12 w-full rounded-xl bg-[#F2F3F5] px-4 text-[15px] font-medium text-[#141920] placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:ring-2 focus:ring-[#141920]"
            />
          </div>

          <div>
            <label
              htmlFor="aerocab-last-name"
              className="mb-2 block text-[14px] font-medium text-[#141920]"
            >
              Last name
            </label>
            <input
              id="aerocab-last-name"
              type="text"
              autoComplete="family-name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Enter last name"
              className="h-12 w-full rounded-xl bg-[#F2F3F5] px-4 text-[15px] font-medium text-[#141920] placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:ring-2 focus:ring-[#141920]"
            />
          </div>
          <button type="submit" className="hidden" aria-hidden="true" />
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
