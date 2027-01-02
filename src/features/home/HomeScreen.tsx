import { ArrowRight, Fuel, Search, Snowflake, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BottomNav, NavTab } from '../../components/ui/BottomNav';
import { GoogleMapView } from '../../components/ui/GoogleMapView';
import { useRiderAuth } from '../../context/RiderAuthContext';
import { riderApi } from '../../services/riderApi';
import { FareRule, VehicleType } from '../../types/app';

interface HomeScreenProps {
  onSelectVehicle: (type: VehicleType) => void;
  onNavigate: (tab: NavTab) => void;
  onOpenLogin: () => void;
}

const FARES_CACHE_KEY = 'aerocab_fares_cache';

export function HomeScreen({
  onSelectVehicle,
  onNavigate,
  onOpenLogin,
}: HomeScreenProps) {
  const { user } = useRiderAuth();
  const [fares, setFares] = useState<Record<VehicleType, FareRule> | null>(() => {
    try {
      const raw = window.sessionStorage.getItem(FARES_CACHE_KEY);
      return raw ? (JSON.parse(raw) as Record<VehicleType, FareRule>) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    riderApi
      .getFares()
      .then((res) => {
        setFares(res.fares);
        try {
          window.sessionStorage.setItem(FARES_CACHE_KEY, JSON.stringify(res.fares));
        } catch {
          // ignore storage errors
        }
      })
      .catch(() => {});
  }, []);

  const tiers: { type: VehicleType; title: string; meta: string; img: string }[] = [
    {
      type: 'Cab',
      title: 'Aero Cab',
      meta: fares ? `₹${fares.Cab.baseFare} base · ₹${fares.Cab.perKm}/km` : '4 seats · AC',
      img: '/images/vehicle-cab.jpg',
    },
    {
      type: 'Auto',
      title: 'Aero Auto',
      meta: fares ? `₹${fares.Auto.baseFare} base · ₹${fares.Auto.perKm}/km` : '3 seats · Fast',
      img: '/images/vehicle-auto.jpg',
    },
    {
      type: 'Bike',
      title: 'Aero Bike',
      meta: fares ? `₹${fares.Bike.baseFare} base · ₹${fares.Bike.perKm}/km` : '1 seat · Beat traffic',
      img: '/images/vehicle-bike.jpg',
    },
  ];

  return (
    <div className="flex h-full flex-col bg-canvas text-ink">
      <div className="flex-1 overflow-y-auto px-4 pb-4 pt-8">
        {/* Sleek "Where to?" search shortcut */}
        <button
          type="button"
          onClick={() => onSelectVehicle('Cab')}
          className="mb-3 flex h-12 w-full items-center gap-3 rounded-2xl bg-white px-4 text-left shadow-sm ring-1 ring-black/5 transition-transform active:scale-[0.99]"
        >
          <Search className="h-4 w-4 text-ink" />
          <span className="flex-1 text-sm font-semibold text-slate-500">
            Where to?
          </span>
          <span className="rounded-full bg-canvas px-2.5 py-1 text-[10.5px] font-bold text-ink">
            Book Now
          </span>
        </button>

      {/* Featured Nearest Ride Card */}
      <button
        type="button"
        onClick={() => onSelectVehicle('Cab')}
        className="w-full rounded-[26px] bg-[#EBEEF3] p-4 text-left transition-transform active:scale-[0.99]"
      >
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
          Nearest Ride
        </span>
        <div className="my-1 flex h-24 items-center justify-center overflow-hidden">
          <img
            src="/images/vehicle-cab.jpg"
            alt="Aero Cab"
            className="h-full w-auto scale-125 object-contain"
          />
        </div>
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-ink">
              Aero Cab Sedan
            </h2>
            <div className="mt-0.5 flex items-center gap-3 text-[10.5px] font-medium text-slate-500">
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
      <div className="mt-3 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onSelectVehicle('Cab')}
          className="relative h-28 overflow-hidden rounded-[22px] shadow-sm ring-1 ring-black/5"
        >
          <div className="pointer-events-none h-full w-full">
            <GoogleMapView zoom={14} />
          </div>
          <span className="absolute right-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[9.5px] font-bold text-ink shadow">
            Open Map
          </span>
        </button>

        <button
          type="button"
          onClick={user ? () => onNavigate('profile') : onOpenLogin}
          className="flex h-28 flex-col items-center justify-center rounded-[22px] bg-blush p-3 text-center transition-transform active:scale-[0.98]"
        >
          <div className="mb-1.5 flex h-10 w-10 items-center justify-center rounded-full bg-ink text-white shadow-md">
            <User className="h-4 w-4" />
          </div>
          <div className="text-[11px] font-semibold text-slate-700">
            {user ? user.name : 'Guest Rider'}
          </div>
          <div className="text-lg font-bold leading-tight tracking-tight text-ink">
            ₹{(user?.totalSpent ?? 0).toLocaleString('en-IN')}
          </div>
          <div className="text-[9.5px] text-slate-500">
            {user ? `${user.totalRides} rides` : 'Tap to sign in'}
          </div>
        </button>
      </div>

      {/* Dark Bento Card — Ride Tiers (tightened, no empty void) */}
      <div className="mt-3 rounded-[26px] bg-ink p-4 text-white shadow-xl">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-widest text-white/50">
            Choose Your Ride
          </span>
          <span className="text-[10px] font-medium text-emerald-400">
            Live fares
          </span>
        </div>

        <div className="divide-y divide-white/10">
          {tiers.map((tier) => (
            <button
              key={tier.type}
              type="button"
              onClick={() => onSelectVehicle(tier.type)}
              className="flex w-full items-center justify-between py-2.5 text-left transition-opacity hover:opacity-85"
            >
              <div>
                <div className="text-[15px] font-bold">{tier.title}</div>
                <div className="text-[10.5px] text-white/60">{tier.meta}</div>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white">
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </button>
          ))}
        </div>
      </div>
      </div>

      <BottomNav active="home" onChange={onNavigate} />
    </div>
  );
}
