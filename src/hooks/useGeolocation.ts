'use client';

import { useState, useEffect } from 'react';

interface GeoState {
  lat: number | null;
  lon: number | null;
  error: string | null;
  loading: boolean;
}

export function useGeolocation(): GeoState {
  const [state, setState] = useState<GeoState>({ lat: null, lon: null, error: null, loading: true });

  useEffect(() => {
    if (!navigator.geolocation) {
      setState({ lat: null, lon: null, error: 'Geolocation not supported', loading: false });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setState({ lat: pos.coords.latitude, lon: pos.coords.longitude, error: null, loading: false }),
      (err) => setState({ lat: null, lon: null, error: err.message, loading: false }),
    );
  }, []);

  return state;
}
