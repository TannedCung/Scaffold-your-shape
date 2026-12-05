import { ImageResponse } from 'next/og';
import { alpha } from '@mui/material/styles';
import { LEAF, NEUTRAL, PINE } from '@/constants/colors';
import { site } from '@/config/site';
import { siteUrl } from '@/lib/siteUrl';

// Rendered by Satori, which takes inline styles only, so colours come straight from the tokens.
export const alt = `${site.name} — Fitness Tracking, Clubs & Challenges`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        backgroundColor: PINE[900],
        color: NEUTRAL.onDark,
        padding: '64px',
        fontFamily: 'sans-serif',
        justifyContent: 'space-between',
        alignItems: 'stretch',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '58%',
          paddingRight: '32px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            backgroundColor: alpha(PINE[200], 0.16),
            color: PINE[200],
            padding: '10px 20px',
            borderRadius: '999px',
            fontSize: '22px',
            fontWeight: 700,
            alignSelf: 'flex-start',
          }}
        >
          {site.name}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              fontSize: '64px',
              fontWeight: 800,
              lineHeight: 1.06,
              letterSpacing: '-0.02em',
            }}
          >
            Build Consistent Fitness, Together.
          </div>
          <div
            style={{
              fontSize: '26px',
              color: PINE[100],
              lineHeight: 1.4,
            }}
          >
            Workouts, outdoor runs, Strava sync, 3D muscle guides, clubs & leaderboards in one calm
            workspace.
          </div>
        </div>

        <div style={{ fontSize: '20px', color: PINE[200], fontWeight: 600 }}>
          {new URL(siteUrl()).host}
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          width: '40%',
          justifyContent: 'center',
        }}
      >
        <div style={{ display: 'flex', gap: '20px' }}>
          <div
            style={{
              flex: 1,
              backgroundColor: PINE[200],
              color: PINE[900],
              borderRadius: '28px',
              padding: '28px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              height: '210px',
            }}
          >
            <div style={{ fontSize: '18px', fontWeight: 700, color: NEUTRAL.onTile }}>
              Weekly Distance
            </div>
            <div style={{ fontSize: '38px', fontWeight: 800 }}>42.8 km</div>
            <div style={{ fontSize: '16px', color: NEUTRAL.onTile }}>+18% vs last week</div>
          </div>
          <div
            style={{
              flex: 1,
              backgroundColor: LEAF[300],
              color: PINE[900],
              borderRadius: '28px',
              padding: '28px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              height: '210px',
            }}
          >
            <div style={{ fontSize: '18px', fontWeight: 700, color: NEUTRAL.onTile }}>
              Active Days
            </div>
            <div style={{ fontSize: '38px', fontWeight: 800 }}>14d</div>
            <div style={{ fontSize: '16px', color: NEUTRAL.onTile }}>Current streak</div>
          </div>
        </div>

        <div
          style={{
            backgroundColor: PINE[600],
            color: NEUTRAL.onDark,
            borderRadius: '28px',
            padding: '28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <div style={{ fontSize: '18px', color: PINE[50], fontWeight: 600 }}>
            3D Exercise Library & Club Challenges
          </div>
          <div style={{ fontSize: '30px', fontWeight: 800 }}>
            18 Guided Movements • Live Leaderboards
          </div>
        </div>
      </div>
    </div>,
    { ...size },
  );
}
