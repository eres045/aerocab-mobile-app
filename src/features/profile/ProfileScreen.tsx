import {
  Briefcase,
  Check,
  Home,
  Loader2,
  LogOut,
  MapPin,
  Phone,
  Shield,
  Star,
  User,
} from 'lucide-react';
import { useState } from 'react';
import { BottomNav, NavTab } from '../../components/ui/BottomNav';
import { useRiderAuth } from '../../context/RiderAuthContext';

interface ProfileScreenProps {
  onNavigate: (tab: NavTab) => void;
  onOpenLogin: () => void;
  onBookPreset: () => void;
}

export function ProfileScreen({
  onNavigate,
  onOpenLogin,
  onBookPreset,
}: ProfileScreenProps) {
  const { user, saveProfile, logout } = useRiderAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [city, setCity] = useState(user?.city ?? 'Bengaluru');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError('');
    setSaved(false);
    setSaving(true);
    try {
      await saveProfile({
        name: name.trim() || user.name,
        email: email.trim(),
        city: city.trim() || 'Bengaluru',
      });
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex h-full flex-col bg-canvas text-ink">
      <div className="flex-1 overflow-y-auto px-4 pb-6 pt-10">
        <h1 className="text-2xl font-bold tracking-tight text-ink">Account</h1>

        {/* Header Card */}
        <div className="mt-4 flex items-center gap-3.5 rounded-[24px] bg-white p-4 shadow-sm ring-1 ring-black/5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-ink text-white">
            <User className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-base font-bold text-ink">
              {user ? user.name : 'Guest Rider'}
            </div>
            <div className="truncate text-xs text-slate-500">
              {user ? user.phone : 'Sign in to save rides & profile'}
            </div>
            {user && (
              <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                <Star className="h-3 w-3 fill-emerald-500 text-emerald-500" />
                {user.rating.toFixed(1)} · {user.totalRides} rides
              </div>
            )}
          </div>
        </div>

        {!user ? (
          <div className="mt-4 rounded-[24px] bg-white p-5 text-center shadow-sm ring-1 ring-black/5">
            <p className="text-sm font-semibold text-ink">You&apos;re browsing as a guest</p>
            <p className="mt-1 text-xs text-slate-500">
              Sign in with your phone number to manage your profile and book rides.
            </p>
            <button
              type="button"
              onClick={onOpenLogin}
              className="mt-4 h-11 w-full rounded-xl bg-ink text-sm font-semibold text-white"
            >
              Sign In with Phone
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSave}
            className="mt-4 space-y-3 rounded-[24px] bg-white p-4 shadow-sm ring-1 ring-black/5"
          >
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Profile Details
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                Full Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="h-10 w-full rounded-xl bg-canvas px-3 text-sm font-medium outline-none ring-1 ring-slate-200 focus:ring-ink"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="h-10 w-full rounded-xl bg-canvas px-3 text-sm font-medium outline-none ring-1 ring-slate-200 focus:ring-ink"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                City
              </label>
              <div className="flex h-10 items-center gap-2 rounded-xl bg-canvas px-3 ring-1 ring-slate-200 focus-within:ring-ink">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Bengaluru"
                  className="w-full bg-transparent text-sm font-medium outline-none"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-ink text-xs font-semibold text-white transition-opacity disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : saved ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Saved to account
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </form>
        )}

        {/* Saved Places Shortcuts */}
        <div className="mt-4 divide-y divide-slate-100 rounded-[24px] bg-white px-4 shadow-sm ring-1 ring-black/5">
          <button
            type="button"
            onClick={onBookPreset}
            className="flex w-full items-center gap-3 py-3.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-canvas text-ink">
              <Home className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <div className="text-xs font-bold text-ink">Home</div>
              <div className="text-[11px] text-slate-500">Quick book from map</div>
            </div>
          </button>
          <button
            type="button"
            onClick={onBookPreset}
            className="flex w-full items-center gap-3 py-3.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-canvas text-ink">
              <Briefcase className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <div className="text-xs font-bold text-ink">Work</div>
              <div className="text-[11px] text-slate-500">Set office drop-off</div>
            </div>
          </button>
          <div className="flex items-center gap-3 py-3.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Shield className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <div className="text-xs font-bold text-ink">Safety &amp; SOS</div>
              <div className="text-[11px] text-slate-500">
                Available live during every active trip
              </div>
            </div>
          </div>
          {user && (
            <div className="flex items-center gap-3 py-3.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-canvas text-slate-600">
                <Phone className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <div className="text-xs font-bold text-ink">Total Spent</div>
                <div className="text-[11px] text-slate-500">
                  ₹{user.totalSpent.toLocaleString('en-IN')} across {user.totalRides} rides
                </div>
              </div>
            </div>
          )}
        </div>

        {user && (
          <button
            type="button"
            onClick={() => {
              logout();
              onOpenLogin();
            }}
            className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-rose-50 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-100"
          >
            <LogOut className="h-4 w-4" />
            Log Out
          </button>
        )}
      </div>

      <BottomNav active="profile" onChange={onNavigate} />
    </div>
  );
}
