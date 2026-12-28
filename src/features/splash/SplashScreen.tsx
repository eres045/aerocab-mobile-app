import { useEffect, useState } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
  durationMs?: number;
}

export function SplashScreen({ onComplete, durationMs = 1600 }: SplashScreenProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const enter = window.requestAnimationFrame(() => setVisible(true));
    const timer = window.setTimeout(onComplete, durationMs);
    return () => {
      window.cancelAnimationFrame(enter);
      window.clearTimeout(timer);
    };
  }, [onComplete, durationMs]);

  return (
    <button
      type="button"
      onClick={onComplete}
      aria-label="Continue to AeroCab"
      className="flex h-full w-full items-center justify-center bg-[#F7F8FA] text-[#141920] focus:outline-none"
    >
      <div
        className={`flex items-baseline gap-1 transition-opacity duration-500 ease-out ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <span className="select-none text-[42px] font-bold leading-none tracking-[-0.045em]">
          AeroCab
        </span>
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
      </div>
    </button>
  );
}
