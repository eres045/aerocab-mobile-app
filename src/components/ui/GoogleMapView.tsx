import { useEffect, useRef } from 'react';
import { loadGoogleMaps } from '../../utils/googleMapsLoader';

interface LatLng {
  lat: number;
  lng: number;
}

interface GoogleMapViewProps {
  center?: LatLng;
  drop?: LatLng | null;
  zoom?: number;
  className?: string;
}

const LIGHT_CLEAN_STYLES: google.maps.MapTypeStyle[] = [
  { elementType: 'geometry', stylers: [{ color: '#eef2f7' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#475569' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#dde5f2' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#c8daf3' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
];

export function GoogleMapView({
  center = { lat: 12.9719, lng: 77.6101 },
  drop = null,
  zoom = 15,
  className = '',
}: GoogleMapViewProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim();

  useEffect(() => {
    if (!apiKey || !ref.current) return;
    let cancelled = false;
    loadGoogleMaps(apiKey)
      .then((g) => {
        if (cancelled || !ref.current) return;
        const map = new g.maps.Map(ref.current, {
          center,
          zoom,
          disableDefaultUI: true,
          keyboardShortcuts: false,
          gestureHandling: 'greedy',
          styles: LIGHT_CLEAN_STYLES,
        });

        new g.maps.Marker({
          map,
          position: center,
          icon: {
            path: g.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: '#141920',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2.5,
          },
        });

        if (drop) {
          new g.maps.Marker({
            map,
            position: drop,
            icon: {
              path: g.maps.SymbolPath.CIRCLE,
              scale: 8,
              fillColor: '#10b981',
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 2.5,
            },
          });

          new g.maps.Polyline({
            map,
            path: [center, drop],
            geodesic: true,
            strokeColor: '#141920',
            strokeOpacity: 0.85,
            strokeWeight: 3.5,
          });

          const bounds = new g.maps.LatLngBounds();
          bounds.extend(center);
          bounds.extend(drop);
          map.fitBounds(bounds, { top: 76, bottom: 56, left: 32, right: 32 });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [apiKey, center.lat, center.lng, drop?.lat, drop?.lng, zoom]);

  return <div ref={ref} className={`h-full w-full bg-[#eef2f7] ${className}`} />;
}
