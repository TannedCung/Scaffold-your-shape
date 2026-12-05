'use client';

import { useEffect, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import type { Map as LeafletMap } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { decodePolyline } from './polyline';

interface RouteMapProps {
  /** Encoded polyline of the route. */
  polyline: string;
  startPosition?: readonly number[] | null;
  endPosition?: readonly number[] | null;
}

const dot = (color: string, border: string) =>
  `<div style="background-color:${color};border-radius:50%;width:12px;height:12px;border:2px solid ${border}"></div>`;

/** Route line on an OpenStreetMap base layer, with optional start/end dots. Client-only (Leaflet needs `window`). */
export default function RouteMap({ polyline, startPosition, endPosition }: RouteMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const theme = useTheme();
  const lineColor = theme.palette.primary.main;
  const endColor = theme.palette.error.main;
  const border = theme.palette.common.white;
  const [startLat, startLng] = startPosition ?? [];
  const [endLat, endLng] = endPosition ?? [];

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let map: LeafletMap | undefined;
    let cancelled = false;

    import('leaflet')
      .then((L) => {
        if (cancelled) return;
        const points = decodePolyline(polyline);
        if (points.length === 0) {
          setFailed(true);
          return;
        }
        const leafletMap = L.map(container);
        map = leafletMap;
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(leafletMap);
        const route = L.polyline(points, {
          color: lineColor,
          weight: 5,
          opacity: 0.8,
          lineCap: 'round',
          lineJoin: 'round',
        }).addTo(leafletMap);
        const marker = (lat: number, lng: number, color: string) =>
          L.marker([lat, lng], {
            icon: L.divIcon({
              html: dot(color, border),
              className: '',
              iconSize: [16, 16],
              iconAnchor: [8, 8],
            }),
          }).addTo(leafletMap);
        if (startLat !== undefined && startLng !== undefined) marker(startLat, startLng, lineColor);
        if (endLat !== undefined && endLng !== undefined) marker(endLat, endLng, endColor);
        leafletMap.fitBounds(route.getBounds());
      })
      .catch((error: unknown) => {
        console.error('Failed to load map', error);
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [polyline, startLat, startLng, endLat, endLng, lineColor, endColor, border]);

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        height: '100%',
        bgcolor: 'brand.tint',
        borderRadius: 2,
        '& .leaflet-control-attribution': { fontSize: '8px' },
      }}
    >
      <Box ref={containerRef} sx={{ position: 'absolute', inset: 0, borderRadius: 'inherit' }} />
      {failed && (
        <Typography
          color="text.secondary"
          sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}
        >
          Map unavailable
        </Typography>
      )}
    </Box>
  );
}
