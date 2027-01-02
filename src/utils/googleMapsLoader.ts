declare global {
  interface Window {
    google?: typeof google;
    __aerocabMobileMaps?: Promise<typeof google>;
  }
}

export function loadGoogleMaps(apiKey: string): Promise<typeof google> {
  if (window.google?.maps) return Promise.resolve(window.google);
  if (window.__aerocabMobileMaps) return window.__aerocabMobileMaps;

  window.__aerocabMobileMaps = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places&v=weekly`;
    script.async = true;
    script.defer = true;
    script.onload = () =>
      window.google?.maps
        ? resolve(window.google)
        : reject(new Error('Maps init failed'));
    script.onerror = () => reject(new Error('Maps script failed'));
    document.head.appendChild(script);
  });

  return window.__aerocabMobileMaps;
}
