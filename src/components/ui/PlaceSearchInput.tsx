import { MapPin } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { loadGoogleMaps } from '../../utils/googleMapsLoader';

interface PlaceResult {
  label: string;
  lat: number;
  lng: number;
}

interface PlaceSearchInputProps {
  value: string;
  placeholder: string;
  dotColor?: 'dark' | 'emerald';
  onChange: (value: string) => void;
  onSelect: (place: PlaceResult) => void;
}

const BENGALURU_PRESETS: PlaceResult[] = [
  { label: 'MG Road Metro', lat: 12.9719, lng: 77.6101 },
  { label: 'Koramangala 4th Block', lat: 12.9352, lng: 77.6245 },
  { label: 'Indiranagar 100ft Rd', lat: 12.9784, lng: 77.6408 },
  { label: 'HSR Layout Sector 2', lat: 12.9121, lng: 77.6446 },
  { label: 'Whitefield ITPL', lat: 12.9855, lng: 77.7361 },
  { label: 'Kempegowda Intl Airport', lat: 13.1986, lng: 77.7066 },
  { label: 'Electronic City Phase 1', lat: 12.8452, lng: 77.6602 },
  { label: 'BTM Layout 2nd Stage', lat: 12.9166, lng: 77.6101 },
];

export function PlaceSearchInput({
  value,
  placeholder,
  dotColor = 'dark',
  onChange,
  onSelect,
}: PlaceSearchInputProps) {
  const [open, setOpen] = useState(false);
  const [predictions, setPredictions] = useState<{ label: string; placeId?: string; lat?: number; lng?: number }[]>([]);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim();

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    if (!open) return;
    const query = value.trim();
    const localMatches = BENGALURU_PRESETS.filter((p) =>
      p.label.toLowerCase().includes(query.toLowerCase())
    );

    if (!apiKey || query.length < 2) {
      setPredictions(localMatches);
      return;
    }

    let cancelled = false;
    loadGoogleMaps(apiKey)
      .then((g) => {
        if (cancelled || !g.maps.places) {
          setPredictions(localMatches);
          return;
        }
        const service = new g.maps.places.AutocompleteService();
        service.getPlacePredictions(
          {
            input: query,
            componentRestrictions: { country: 'in' },
            location: new g.maps.LatLng(12.9719, 77.6101),
            radius: 50000,
          },
          (results, status) => {
            if (cancelled) return;
            if (status === g.maps.places.PlacesServiceStatus.OK && results?.length) {
              setPredictions(
                results.slice(0, 5).map((r) => ({
                  label: r.description,
                  placeId: r.place_id,
                }))
              );
            } else {
              setPredictions(localMatches);
            }
          }
        );
      })
      .catch(() => {
        if (!cancelled) setPredictions(localMatches);
      });

    return () => {
      cancelled = true;
    };
  }, [value, open, apiKey]);

  const handlePick = (item: { label: string; placeId?: string; lat?: number; lng?: number }) => {
    if (typeof item.lat === 'number' && typeof item.lng === 'number') {
      onChange(item.label);
      onSelect({ label: item.label, lat: item.lat, lng: item.lng });
      setOpen(false);
      return;
    }
    if (!apiKey || !item.placeId) {
      onChange(item.label);
      setOpen(false);
      return;
    }
    loadGoogleMaps(apiKey)
      .then((g) => {
        const geocoder = new g.maps.Geocoder();
        geocoder.geocode({ placeId: item.placeId }, (results, status) => {
          if (status === 'OK' && results?.[0]?.geometry?.location) {
            const loc = results[0].geometry.location;
            onChange(item.label);
            onSelect({ label: item.label, lat: loc.lat(), lng: loc.lng() });
          } else {
            onChange(item.label);
          }
          setOpen(false);
        });
      })
      .catch(() => {
        onChange(item.label);
        setOpen(false);
      });
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="flex h-9 items-center gap-2 rounded-xl bg-canvas px-3 ring-1 ring-slate-200 focus-within:ring-ink">
        <span
          className={`h-2 w-2 shrink-0 rounded-full ${
            dotColor === 'emerald' ? 'bg-emerald-500' : 'bg-ink'
          }`}
        />
        <input
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          placeholder={placeholder}
          className="w-full bg-transparent text-xs font-medium text-ink outline-none placeholder:text-slate-400"
        />
      </div>

      {open && predictions.length > 0 && (
        <div className="absolute inset-x-0 bottom-11 z-[100] max-h-52 overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
          {predictions.map((item) => (
            <button
              key={item.placeId || item.label}
              type="button"
              onClick={() => handlePick(item)}
              className="flex w-full items-center gap-2 border-b border-slate-100 px-3 py-2 text-left text-[11.5px] font-medium text-ink last:border-b-0 hover:bg-canvas"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
