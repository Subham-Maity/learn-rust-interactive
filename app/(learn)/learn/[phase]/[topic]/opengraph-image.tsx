import { ImageResponse } from 'next/og';
import { getPhase, getTopic } from '@/lib/curriculum/selectors';
import type { TopicId } from '@/lib/curriculum/types';
import { site } from '@/lib/site';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function TopicOgImage({
  params,
}: {
  params: Promise<{ phase: string; topic: string }>;
}) {
  const { phase, topic } = await params;
  const phaseNum = Number(phase);
  const phaseMeta = getPhase(phaseNum);
  const topicMeta = getTopic(phaseNum, topic as TopicId);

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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 24, fontWeight: 700, color: '#ff7a33' }}>
            {site.name}
          </span>
          <span style={{ fontSize: 22, color: '#a9b3bd' }}>
            Phase {String(phaseNum).padStart(2, '0')} · {phaseMeta?.rank ?? ''}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <span style={{ fontSize: 28, color: '#86a8e7' }}>
            Topic {topicMeta?.id ?? topic}
          </span>
          <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.08 }}>
            {topicMeta?.title ?? 'Rust Mastery Lesson'}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            borderTop: '1px solid #2e3945',
            paddingTop: 24,
            fontSize: 20,
            color: '#a9b3bd',
          }}
        >
          <span>+{topicMeta?.xp ?? 10} XP · {phaseMeta?.project ?? 'taskctl'}</span>
          <span style={{ color: '#46cdb0' }}>Interactive Rust Lesson</span>
        </div>
      </div>
    ),
    { ...size }
  );
}

