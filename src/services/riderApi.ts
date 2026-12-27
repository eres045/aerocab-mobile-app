import { FareEstimate, FareRule, RideRecord, UserProfile, VehicleType } from '../types/app';

export const API_BASE_URL = (
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ||
  'https://aerocab-backend.onrender.com'
).replace(/\/$/, '');

const TOKEN_KEY = 'aerocab-rider-token';

export function getRiderToken(): string | null {
  return typeof window === 'undefined' ? null : window.localStorage.getItem(TOKEN_KEY);
}

export function setRiderToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
}

async function req<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getRiderToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init.headers as Record<string, string>) || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      (data && typeof data === 'object' && 'error' in data && String(data.error)) ||
        `Request failed (${res.status})`
    );
  }
  return data as T;
}

export const riderApi = {
  sendOtp: (phone: string) =>
    req<{ ok: boolean; expiresInSec: number; devOtp?: string }>('/api/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ phone, role: 'rider' }),
    }),

  verifyOtp: (phone: string, code: string, name?: string) =>
    req<{ ok: boolean; token: string; user: UserProfile }>('/api/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phone, code, role: 'rider', name }),
    }),

  getProfile: () => req<{ ok: boolean; user: UserProfile }>('/api/user/profile'),

  updateProfile: (payload: { name?: string; email?: string; city?: string }) =>
    req<{ ok: boolean; user: UserProfile }>('/api/user/update', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getFares: () =>
    req<{ ok: boolean; fares: Record<VehicleType, FareRule>; maxSurge: number }>(
      '/api/settings/fares'
    ),

  estimate: (payload: {
    pickupLat: number;
    pickupLng: number;
    dropLat: number;
    dropLng: number;
    promoCode?: string;
  }) =>
    req<{ ok: boolean; distanceKm: number; estimates: FareEstimate[] }>(
      '/api/booking/estimate',
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  createBooking: (payload: {
    pickup: string;
    pickupLat: number;
    pickupLng: number;
    drop: string;
    dropLat: number;
    dropLng: number;
    vehicleType: VehicleType;
    paymentMethod: 'UPI' | 'Cash' | 'Wallet' | 'PhonePe' | 'Paytm';
    promoCode?: string;
  }) =>
    req<{ ok: boolean; ride: RideRecord }>('/api/booking/create', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getActiveRide: () => req<{ ok: boolean; ride: RideRecord | null }>('/api/ride/active'),

  getRideHistory: () => req<{ ok: boolean; rides: RideRecord[] }>('/api/ride/history'),

  cancelRide: (rideId: string) =>
    req<{ ok: boolean; ride: RideRecord }>('/api/ride/cancel', {
      method: 'POST',
      body: JSON.stringify({ rideId }),
    }),

  validatePromo: (code: string) =>
    req<{ ok: boolean; promo: { code: string; discountType: 'percent' | 'flat'; value: number; maxCap: number } }>(
      '/api/promos/validate',
      { method: 'POST', body: JSON.stringify({ code }) }
    ),

  createSosTicket: (payload: { subject: string; description: string; raisedBy: string }) =>
    req<{ ok: boolean }>('/api/support/tickets', {
      method: 'POST',
      body: JSON.stringify({ ...payload, role: 'Rider', priority: 'SOS' }),
    }),
};
