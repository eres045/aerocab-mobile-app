import { Car } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BottomNav, NavTab } from '../../components/ui/BottomNav';
import { useRiderAuth } from '../../context/RiderAuthContext';
import { riderApi } from '../../services/riderApi';
import { RideRecord } from '../../types/app';

interface HistoryScreenProps {
  onNavigate: (tab: NavTab) => void;
  onSelectRide: (ride: RideRecord) => void;
}

export function HistoryScreen({ onNavigate, onSelectRide }: HistoryScreenProps) {
  const { user } = useRiderAuth();
  const [rides, setRides] = useState<RideRecord[]>([]);

  useEffect(() => {
    if (!user) return;
    riderApi
      .getRideHistory()
      .then((res) => setRides(res.rides))
      .catch(() => {});
  }, [user]);

  return (
    <div className="flex h-full flex-col bg-canvas text-ink">
      <div className="flex flex-1 flex-col overflow-hidden px-5 pb-4 pt-10">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">My Rides</h2>
          {user && (
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 shadow-sm">
              {rides.length} total
            </span>
          )}
        </div>

      {rides.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-[28px] bg-white p-6 text-center shadow-sm">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-mist text-ink">
            <Car className="h-6 w-6" />
          </div>
          <p className="text-sm font-bold">
            {user ? 'No rides yet' : 'Sign in to view your rides'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Completed and active bookings synced with Supabase will appear here.
          </p>
        </div>
      ) : (
        <div className="flex-1 space-y-3 overflow-y-auto">
          {rides.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => onSelectRide(r)}
              className="flex w-full items-center justify-between rounded-2xl bg-white p-4 text-left shadow-sm transition-transform active:scale-[0.99]"
            >
              <div>
                <div className="text-sm font-bold">
                  Aero {r.vehicleType} • {r.id}
                </div>
                <div className="mt-0.5 text-xs text-slate-500">
                  {r.pickup} → {r.drop}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-extrabold">₹{r.fare}</div>
                <div
                  className={`text-[10.5px] font-semibold ${
                    r.status === 'Cancelled'
                      ? 'text-rose-500'
                      : r.status === 'Completed'
                        ? 'text-emerald-600'
                        : r.status === 'Pending'
                          ? 'text-amber-600'
                          : 'text-sky-600'
                  }`}
                >
                  {r.status}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
      </div>

      <BottomNav active="history" onChange={onNavigate} />
    </div>
  );
}
