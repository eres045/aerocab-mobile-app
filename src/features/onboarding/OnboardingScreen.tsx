import { ArrowRight } from 'lucide-react';

interface OnboardingScreenProps {
  onStart: () => void;
}

export function OnboardingScreen({ onStart }: OnboardingScreenProps) {
  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#F7F8FA] px-6 pb-8 pt-14 text-[#141920]">
      {/* Top centered real AeroCab logo */}
      <div className="flex justify-center">
        <img
          src="/images/aerocab-logo.png"
          alt="AeroCab"
          className="h-9 w-auto object-contain"
        />
      </div>

      {/* Center hero visual + headline */}
      <div className="flex flex-col items-center text-center">
        <div className="mb-8 flex h-56 w-full max-w-[300px] items-center justify-center overflow-hidden rounded-[32px] bg-[#EBEEF3] px-4">
          <img
            src="/images/vehicle-cab.jpg"
            alt="AeroCab sedan"
            className="h-auto w-full scale-110 object-contain"
          />
        </div>

        <h1 className="text-[32px] font-semibold leading-[1.15] tracking-[-0.03em] text-[#141920]">
          Move with safety
        </h1>
        <p className="mt-2.5 max-w-[260px] text-[14px] leading-relaxed text-slate-500">
          Verified rides across cab, auto, and bike with live tracking.
        </p>
      </div>

      {/* Full-width bottom CTA with right arrow */}
      <button
        type="button"
        onClick={onStart}
        className="relative flex h-14 w-full items-center justify-center rounded-2xl bg-[#141920] px-6 text-[15px] font-semibold text-white transition-transform active:scale-[0.98]"
      >
        <span>Get Started</span>
        <ArrowRight className="absolute right-5 h-5 w-5" />
      </button>
    </div>
  );
}
