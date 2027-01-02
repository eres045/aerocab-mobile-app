export type AppScreen =
  | 'splash'
  | 'onboarding'
  | 'login'
  | 'home'
  | 'map-booking'
  | 'ride-detail'
  | 'history'
  | 'profile';

export type VehicleType = 'Cab' | 'Auto' | 'Bike';

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  totalRides: number;
  totalSpent: number;
  rating: number;
}

export interface FareRule {
  baseFare: number;
  perKm: number;
  perMin: number;
  cancelFee: number;
}

export interface FareEstimate {
  vehicleType: VehicleType;
  distanceKm: number;
  etaMin: number;
  baseEstimate: number;
  discount: number;
  finalFare: number;
}

export interface RideRecord {
  id: string;
  riderId: string;
  riderName: string;
  driverName: string | null;
  plateNumber: string | null;
  vehicleType: VehicleType;
  pickup: string;
  pickupLat: number;
  pickupLng: number;
  drop: string;
  dropLat: number;
  dropLng: number;
  distanceKm: number;
  etaMin: number;
  fare: number;
  paymentMethod: string;
  status: 'Pending' | 'En Route' | 'On Trip' | 'Completed' | 'Cancelled';
  createdAt: string;
}
