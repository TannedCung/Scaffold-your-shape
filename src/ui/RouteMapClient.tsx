'use client';

import dynamic from 'next/dynamic';
import { LoadingState } from '@/ui/DataState';

// Leaflet needs `window`, so the map is only rendered in the browser.
export const RouteMapClient = dynamic(() => import('@/ui/RouteMap'), {
  ssr: false,
  loading: LoadingState,
});
