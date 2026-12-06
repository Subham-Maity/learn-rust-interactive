import { ImageResponse } from 'next/og';
import { site } from '@/lib/site';

export const alt = site.name;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          backgroundColor: '#0f1318',
          color: '#ece7da',
          border: '2px solid #2e3945',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 6,
              backgroundColor: '#ff7a33',
            }}
          />
          <span style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em' }}>
            {site.name}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 920 }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: '-0.03em',
            }}
          >
            Learn Rust by fighting the compiler.
          </div>
          <div style={{ fontSize: 26, color: '#a9b3bd', lineHeight: 1.4 }}>
            18 phases · Compiler Fights · Predict It · Build It · Local browser save
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid #2e3945',
            paddingTop: 24,
            fontSize: 20,
            color: '#a9b3bd',
          }}
        >
          <span>taskctl (Phases 1–12) · kvnode (Phases 13–18)</span>
          <span style={{ color: '#46cdb0' }}>No login required</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
