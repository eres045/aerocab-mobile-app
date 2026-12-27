import { AlertTriangle, ArrowLeft, Fuel, MapPin, Shield, Star, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GoogleMapView } from '../../components/ui/GoogleMapView';
import { riderApi } from '../../services/riderApi';
import { getRiderSocket } from '../../services/socketClient';
import { RideRecord } from '../../types/app';

interface RideDetailScreenProps {
  ride: RideRecord;
  onBack: () => void;
  onUpdated: (ride: RideRecord) => void;
}

export function RideDetailScreen({ ride, onBack, onUpdated }: RideDetailScreenProps) {
  const [cancelling, setCancelling] = useState(false);
  const [sosSent, setSosSent] = useState(false);

  useEffect(() => {
    const socket = getRiderSocket();
    socket.emit('ride:join', ride.id);
    const onStatus = (updated: RideRecord) => {
      if (updated.id === ride.id) onUpdated(updated);
    };
    socket.on('ride:status', onStatus);
    return () => {
      socket.off('ride:status', onStatus);
    };
  }, [ride.id, onUpdated]);

  const handleSos = async () => {
    try {
      await riderApi.createSosTicket({
        subject: `SOS Alert — Ride ${ride.id}`,
        description: `Emergency raised during trip ${ride.pickup} → ${ride.drop}`,
        raisedBy: ride.riderName,
      });
      setSosSent(true);
    } catch {
      // ignore if offline
    }
  };

  const handleCancel = async () => {
    setCancelling(true);
    try {
      const res = await riderApi.cancelRide(ride.id);
      onUpdated(res.ride);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#2b2d30] text-white">
      {/* Top hero vehicle image */}
      <div className="relative h-56 shrink-0 bg-gradient-to-b from-[#d8dce2] to-[#989ca3]">
        <img
          src={
            ride.vehicleType === 'Bike'
              ? '/images/vehicle-bike.png'
              : ride.vehicleType === 'Auto'
                ? '/images/vehicle-auto.png'
                : '/images/vehicle-cab.png'
          }
          alt={ride.vehicleType}
          className="h-full w-full object-contain p-5 drop-shadow-xl"
        />
        <button
          type="button"
          onClick={onBack}
          className="absolute left-4 top-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-md"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={handleSos}
          className="absolute right-4 top-10 inline-flex h-10 items-center gap-1.5 rounded-full bg-rose-600 px-3.5 text-xs font-bold text-white shadow-lg"
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          {sosSent ? 'SOS Sent' : 'SOS'}
        </button>
      </div>

      {/* Dark translucent card body (matches ref #3) */}
      <div className="-mt-6 flex flex-1 flex-col justify-between rounded-t-[30px] bg-gradient-to-b from-[#3b3e42] to-[#1f2124] p-5">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold tracking-tight">
                Aero {ride.vehicleType} • {ride.id}
              </h2>
              <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-white/70">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {ride.status} · {ride.driverName || 'Finding nearby driver'}
              </p>
            </div>
            <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold">
              {ride.plateNumber || 'LIVE'}
            </span>
          </div>

          {/* 4-column specs strip */}
          <div className="grid grid-cols-4 gap-2 rounded-2xl bg-black/25 p-3 text-center text-[11px]">
            <div>
              <Fuel className="mx-auto mb-1 h-4 w-4 text-white/80" />
              <div className="font-semibold">{ride.distanceKm} km</div>
            </div>
            <div>
              <Users className="mx-auto mb-1 h-4 w-4 text-white/80" />
              <div className="font-semibold">
                {ride.vehicleType === 'Bike' ? '1 seat' : ride.vehicleType === 'Auto' ? '3 seats' : '4 seats'}
              </div>
            </div>
            <div>
              <Shield className="mx-auto mb-1 h-4 w-4 text-white/80" />
              <div className="font-semibold">{ride.paymentMethod}</div>
            </div>
            <div>
              <MapPin className="mx-auto mb-1 h-4 w-4 text-white/80" />
              <div className="font-semibold">{ride.etaMin} min</div>
            </div>
          </div>

          {/* Location + Mini-Map */}
          <div className="flex items-center gap-3">
            <div className="flex-1 space-y-1.5 text-xs">
              <div className="text-[10.5px] text-white/50 uppercase">Pickup</div>
              <div className="font-semibold">{ride.pickup}</div>
              <div className="text-[10.5px] text-white/50 uppercase pt-1">Drop</div>
              <div className="font-semibold">{ride.drop}</div>
            </div>
            <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl ring-2 ring-white/15">
              <GoogleMapView
                center={{ lat: ride.pickupLat, lng: ride.pickupLng }}
                zoom={14}
              />
            </div>
          </div>
        </div>

        {/* Sticky bottom fare + action */}
        <div className="mt-5 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
          <div>
            <div className="text-[11px] text-white/60">Total Fare</div>
            <div className="text-2xl font-extrabold">₹{ride.fare}</div>
          </div>
          {ride.status !== 'Cancelled' && ride.status !== 'Completed' ? (
            <button
              type="button"
              disabled={cancelling}
              onClick={handleCancel}
              className="h-12 flex-1 max-w-[180px] rounded-full bg-white text-sm font-bold text-ink shadow-lg transition-transform active:scale-[0.98] disabled:opacity-60"
            >
              {cancelling ? 'Cancelling...' : 'Cancel Ride'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onBack}
              className="h-12 flex-1 max-w-[180px] rounded-full bg-white text-sm font-bold text-ink shadow-lg"
            >
              Back Home
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
