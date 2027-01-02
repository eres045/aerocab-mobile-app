import { ArrowLeft, Gauge, Loader2, LocateFixed, Shield, Snowflake } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GoogleMapView } from '../../components/ui/GoogleMapView';
import { PlaceSearchInput } from '../../components/ui/PlaceSearchInput';
import { useRiderAuth } from '../../context/RiderAuthContext';
import { riderApi } from '../../services/riderApi';
import { FareEstimate, RideRecord, VehicleType } from '../../types/app';

interface MapBookingScreenProps {
  initialVehicle: VehicleType;
  onBack: () => void;
  onRequireLogin: () => void;
  onRideCreated: (ride: RideRecord) => void;
}

const VEHICLE_META: Record<
  VehicleType,
  { name: string; img: string; seats: string; speed: string; feature: string }
> = {
  Cab: {
    name: 'Aero Cab Sedan',
    img: '/images/vehicle-cab.jpg',
    seats: '4 seats',
    speed: '5 min ETA',
    feature: 'Climate AC',
  },
  Auto: {
    name: 'Aero Auto EV',
    img: '/images/vehicle-auto.jpg',
    seats: '3 seats',
    speed: '3 min ETA',
    feature: 'Eco Ride',
  },
  Bike: {
    name: 'Aero Bike Express',
    img: '/images/vehicle-bike.jpg',
    seats: '1 seat',
    speed: '2 min ETA',
    feature: 'Beat Traffic',
  },
};

export function MapBookingScreen({
  initialVehicle,
  onBack,
  onRequireLogin,
  onRideCreated,
}: MapBookingScreenProps) {
  const { user } = useRiderAuth();
  const [vehicleType, setVehicleType] = useState<VehicleType>(initialVehicle);
  const [pickup, setPickup] = useState('MG Road Metro');
  const [pickupCoords, setPickupCoords] = useState({ lat: 12.9719, lng: 77.6101 });
  const [drop, setDrop] = useState('Koramangala 4th Block');
  const [dropCoords, setDropCoords] = useState({ lat: 12.9352, lng: 77.6245 });
  const [estimates, setEstimates] = useState<FareEstimate[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Cash' | 'Wallet'>('UPI');
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | undefined>(undefined);
  const [promoNote, setPromoNote] = useState('');
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');

  const fetchEstimate = (promo?: string, origin = pickupCoords) => {
    riderApi
      .estimate({
        pickupLat: origin.lat,
        pickupLng: origin.lng,
        dropLat: dropCoords.lat,
        dropLng: dropCoords.lng,
        promoCode: promo,
      })
      .then((res) => setEstimates(res.estimates))
      .catch(() => {});
  };

  useEffect(() => {
    fetchEstimate(appliedPromo, pickupCoords);
  }, [appliedPromo, pickupCoords.lat, pickupCoords.lng, dropCoords.lat, dropCoords.lng]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setPickupCoords(next);
        setPickup('Current GPS Location');
      },
      () => setError('Location permission denied')
    );
  };

  const handleApplyPromo = async () => {
    const code = promoCode.trim().toUpperCase();
    if (!code) return;
    setPromoNote('');
    try {
      await riderApi.validatePromo(code);
      setAppliedPromo(code);
      setPromoNote(`Applied ${code}`);
    } catch {
      setAppliedPromo(undefined);
      setPromoNote('Invalid or inactive promo code');
    }
  };

  const currentEst = estimates.find((e) => e.vehicleType === vehicleType);
  const meta = VEHICLE_META[vehicleType];

  const handleBook = async () => {
    if (!user) {
      onRequireLogin();
      return;
    }
    setError('');
    setBooking(true);
    try {
      const res = await riderApi.createBooking({
        pickup,
        pickupLat: pickupCoords.lat,
        pickupLng: pickupCoords.lng,
        drop,
        dropLat: dropCoords.lat,
        dropLng: dropCoords.lng,
        vehicleType,
        paymentMethod,
        promoCode: appliedPromo,
      });
      onRideCreated(res.ride);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-white text-ink">
      {/* Top full-bleed map */}
      <div className="relative flex-1">
        <GoogleMapView center={pickupCoords} drop={dropCoords} zoom={14} />

        <div className="absolute inset-x-4 top-10 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex gap-1.5 rounded-full bg-white/95 p-1 shadow-md">
            {(['Cab', 'Auto', 'Bike'] as VehicleType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setVehicleType(t)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                  vehicleType === t
                    ? 'bg-ink text-white'
                    : 'text-slate-600 hover:text-ink'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleUseMyLocation}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md"
            aria-label="Use my GPS location"
            title="Use my GPS location"
          >
            <LocateFixed className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Dark vehicle header + White booking sheet (matches ref #2 right) */}
      <div className="relative z-20 overflow-hidden rounded-t-[26px] bg-ink shadow-2xl">
        <div className="flex items-center justify-between px-5 pb-2.5 pt-3.5 text-white">
          <div>
            <h2 className="text-base font-bold tracking-tight">{meta.name}</h2>
            <p className="text-[11px] text-white/65">
              {currentEst
                ? `${currentEst.distanceKm} km · ${currentEst.etaMin} min`
                : 'Calculating live estimate...'}
            </p>
          </div>
          <img
            src={meta.img}
            alt={meta.name}
            className="h-12 w-20 rounded-xl bg-[#EBEEF3] object-contain p-0.5 shadow-lg"
          />
        </div>

        <div className="rounded-t-[24px] bg-white px-5 pb-5 pt-3.5">
          {/* Pickup / Drop inputs with live Places autocomplete */}
          <div className="mb-2.5 space-y-1.5">
            <PlaceSearchInput
              value={pickup}
              placeholder="Pickup location"
              dotColor="dark"
              onChange={setPickup}
              onSelect={(place) => setPickupCoords({ lat: place.lat, lng: place.lng })}
            />
            <PlaceSearchInput
              value={drop}
              placeholder="Drop location"
              dotColor="emerald"
              onChange={setDrop}
              onSelect={(place) => setDropCoords({ lat: place.lat, lng: place.lng })}
            />
            <div className="flex gap-1.5">
              <input
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                placeholder="Promo code (optional)"
                className="h-8 flex-1 rounded-lg bg-canvas px-2.5 text-[11px] font-medium uppercase outline-none ring-1 ring-slate-200 focus:ring-ink"
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                className="rounded-lg bg-ink px-3 text-[11px] font-semibold text-white"
              >
                Apply
              </button>
            </div>
            {promoNote && (
              <p className={`text-[10.5px] font-medium ${appliedPromo ? 'text-emerald-600' : 'text-rose-500'}`}>
                {promoNote}
              </p>
            )}
          </div>

          {/* Features row */}
          <p className="mb-1.5 text-[11px] font-bold text-ink">Features</p>
          <div className="mb-3 grid grid-cols-3 gap-2">
            <div className="rounded-2xl border border-slate-100 bg-canvas p-2.5">
              <Snowflake className="mb-1 h-4 w-4 text-ink" />
              <div className="text-[11px] font-bold">{meta.feature}</div>
              <div className="text-[10px] text-slate-500">{meta.seats}</div>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-canvas p-2.5">
              <Gauge className="mb-1 h-4 w-4 text-ink" />
              <div className="text-[11px] font-bold">{meta.speed}</div>
              <div className="text-[10px] text-slate-500">Pickup</div>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-canvas p-2.5">
              <Shield className="mb-1 h-4 w-4 text-ink" />
              <div className="text-[11px] font-bold">{paymentMethod}</div>
              <button
                type="button"
                onClick={() =>
                  setPaymentMethod((p) =>
                    p === 'UPI' ? 'Cash' : p === 'Cash' ? 'Wallet' : 'UPI'
                  )
                }
                className="text-[10px] font-semibold text-violet-600"
              >
                Switch
              </button>
            </div>
          </div>

          {error && (
            <p className="mb-3 rounded-xl bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-600">
              {error}
            </p>
          )}

          {/* Price + Book Now pill */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-2xl font-extrabold tracking-tight text-ink">
                ₹{currentEst?.finalFare ?? '—'}
              </div>
              <div className="text-[10.5px] font-medium text-slate-500">
                Estimated fare
              </div>
            </div>
            <button
              type="button"
              onClick={handleBook}
              disabled={booking}
              className="inline-flex h-13 flex-1 max-w-[190px] items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-bold text-white shadow-lg transition-transform active:scale-[0.98] disabled:opacity-60"
            >
              {booking && <Loader2 className="h-4 w-4 animate-spin" />}
              {user ? 'Book Now' : 'Sign in to Book'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
