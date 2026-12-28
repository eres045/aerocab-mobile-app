import { ArrowRight, Bell, MapPin } from 'lucide-react';
import { useState } from 'react';

interface NotificationsStepProps {
  onContinue: () => void;
}

export function NotificationsStep({ onContinue }: NotificationsStepProps) {
  const [requesting, setRequesting] = useState(false);

  const handleNext = async () => {
    setRequesting(true);
    try {
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission().catch(() => {});
      }
      window.localStorage.setItem('aerocab_notifications_prompted', 'true');
    } catch {
      // ignore storage/permission errors
    } finally {
      setRequesting(false);
      onContinue();
    }
  };

  return (
    <div className="flex h-full flex-col justify-between bg-white px-6 pb-8 pt-16 text-[#141920]">
      <div />

      {/* Center minimalist illustration + copy */}
      <div className="flex flex-col items-start">
        <div className="mx-auto mb-12 flex h-44 w-44 items-center justify-center rounded-full bg-emerald-50">
          <div className="relative flex h-32 w-24 flex-col items-center justify-between rounded-2xl border-[3px] border-[#141920] bg-gradient-to-b from-emerald-100 to-emerald-200/70 p-2 shadow-sm">
            {/* Phone notch */}
            <div className="h-1.5 w-8 rounded-full bg-[#141920]" />
            {/* Map pin */}
            <div className="-ml-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-emerald-600 shadow">
              <MapPin className="h-6 w-6 fill-emerald-500/20" />
            </div>
            {/* Home indicator dot */}
            <div className="h-2 w-2 rounded-full bg-[#141920]" />

            {/* Floating dark notification bubble */}
            <div className="absolute -right-10 top-9 flex items-center gap-2 rounded-xl bg-[#141920] px-3 py-2 text-white shadow-lg">
              <Bell className="h-4 w-4 shrink-0 text-emerald-400" />
              <div className="space-y-1">
                <div className="h-1.5 w-9 rounded-full bg-white/90" />
                <div className="h-1.5 w-6 rounded-full bg-white/50" />
              </div>
            </div>
          </div>
        </div>

        <h1 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.03em] text-[#141920]">
          Ride easy with real-time trip updates
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-slate-500">
          Allow AeroCab push notifications to receive trip status, driver updates, and promotional offers. You can change this in Settings at any time.
        </p>
      </div>

      {/* Full-width bottom CTA with right arrow */}
      <button
        type="button"
        disabled={requesting}
        onClick={handleNext}
        className="relative flex h-14 w-full items-center justify-center rounded-2xl bg-[#141920] px-6 text-[15px] font-semibold text-white transition-transform active:scale-[0.98] disabled:opacity-70"
      >
        <span>{requesting ? 'Continuing...' : 'Next'}</span>
        <ArrowRight className="absolute right-5 h-5 w-5" />
      </button>
    </div>
  );
}
