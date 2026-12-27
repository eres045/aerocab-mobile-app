import { ArrowRight, Bell, Fuel, Info, Snowflake, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GoogleMapView } from '../../components/ui/GoogleMapView';
import { useRiderAuth } from '../../context/RiderAuthContext';
import { riderApi } from '../../services/riderApi';
import { FareRule, VehicleType } from '../../types/app';

interface HomeScreenProps {
  onSelectVehicle: (type: VehicleType) => void;
  onOpenHistory: () => void;
  onOpenLogin: () => void;
}

export function HomeScreen({
  onSelectVehicle,
  onOpenHistory,
  onOpenLogin,
}: HomeScreenProps) {
  const { user } = useRiderAuth();
  const [fares, setFares] = useState<Record<VehicleType, FareRule> | null>(null);

  useEffect(() => {
    riderApi
      .getFares()
      .then((res) => setFares(res.fares))
      .catch(() => {});
  }, []);

  const tiers: { type: VehicleType; title: string; meta: string; img: string }[] = [
    {
      type: 'Cab',
      title: 'Aero Cab',
      meta: fares ? `₹${fares.Cab.baseFare} base · ₹${fares.Cab.perKm}/km` : '4 seats · AC',
      img: '/images/vehicle-cab.png',
    },
    {
      type: 'Auto',
      title: 'Aero Auto',
      meta: fares ? `₹${fares.Auto.baseFare} base · ₹${fares.Auto.perKm}/km` : '3 seats · Fast',
      img: '/images/vehicle-auto.png',
    },
    {
      type: 'Bike',
      title: 'Aero Bike',
      meta: fares ? `₹${fares.Bike.baseFare} base · ₹${fares.Bike.perKm}/km` : '1 seat · Beat traffic',
      img: '/images/vehicle-bike.png',
    },
  ];

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-canvas px-4 pb-6 pt-8 text-ink">
      {/* Top Pills */}
      <div className="mb-4 flex items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenHistory}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-white text-xs font-semibold shadow-sm"
        >
          <Info className="h-4 w-4 text-slate-600" />
          My Rides
        </button>
        <button
          type="button"
          onClick={user ? onOpenHistory : onOpenLogin}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-white text-xs font-semibold shadow-sm"
        >
          <Bell className="h-4 w-4 text-slate-600" />
          {user ? 'Alerts' : 'Sign In'}
        </button>
      </div>

      {/* Featured Nearest Ride Card */}
      <button
        type="button"
        onClick={() => onSelectVehicle('Cab')}
        className="w-full rounded-[28px] bg-mist p-5 text-left transition-transform active:scale-[0.99]"
      >
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
          Nearest Ride
        </span>
        <div className="my-2 flex h-28 items-center justify-center">
          <img
            src="/images/vehicle-cab.png"
            alt="Aero Cab"
            className="h-full w-auto object-contain drop-shadow-md"
          />
        </div>
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-ink">
              Aero Cab Sedan
            </h2>
            <div className="mt-1 flex items-center gap-3 text-[11px] font-medium text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Fuel className="h-3 w-3" /> AC / EV
              </span>
              <span className="inline-flex items-center gap-1">
                <Snowflake className="h-3 w-3" /> 4 min away
              </span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm font-bold text-ink">
              {fares ? `₹${fares.Cab.baseFare}` : '—'}
            </div>
            <div className="text-[10px] text-slate-500">base fare</div>
          </div>
        </div>
      </button>

      {/* Bento 2-Column Row: Mini Map + Profile/Wallet */}
      <div className="mt-3.5 grid grid-cols-2 gap-3.5">
        <button
          type="button"
          onClick={() => onSelectVehicle('Cab')}
          className="relative h-40 overflow-hidden rounded-[26px] shadow-sm ring-1 ring-black/5"
        >
          <GoogleMapView zoom={14} />
          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-ink shadow">
            Open Map
          </span>
        </button>

        <button
          type="button"
          onClick={user ? onOpenHistory : onOpenLogin}
          className="flex h-40 flex-col items-center justify-center rounded-[26px] bg-blush p-4 text-center transition-transform active:scale-[0.98]"
        >
          <div className="mb-2.5 flex h-12 w-12 items-center justify-center rounded-full bg-ink text-white shadow-md">
            <User className="h-5 w-5" />
          </div>
          <div className="text-xs font-semibold text-slate-700">
            {user ? user.name : 'Guest Rider'}
          </div>
          <div className="mt-1 text-xl font-bold tracking-tight text-ink">
            ₹{(user?.totalSpent ?? 0).toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] text-slate-500">
            {user ? `${user.totalRides} rides` : 'Tap to sign in'}
          </div>
        </button>
      </div>

      {/* Dark Bento Card — Ride Tiers */}
      <div className="mt-3.5 flex-1 rounded-[28px] bg-ink p-5 text-white shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-widest text-white/50">
            Choose Your Ride
          </span>
          <span className="text-[10px] font-medium text-emerald-400">
            Live fares
          </span>
        </div>

        <div className="space-y-3">
          {tiers.map((tier) => (
            <button
              key={tier.type}
              type="button"
              onClick={() => onSelectVehicle(tier.type)}
              className="flex w-full items-center justify-between rounded-2xl bg-white/[0.06] px-3.5 py-3 text-left transition-colors hover:bg-white/[0.12]"
            >
              <div>
                <div className="text-base font-bold">{tier.title}</div>
                <div className="text-[11px] text-white/60">{tier.meta}</div>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white">
                <ArrowRight className="h-4 w-4" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
