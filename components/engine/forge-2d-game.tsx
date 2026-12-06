'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowCounterClockwise,
  Check,
  Fire,
  GameController,
  Lightning,
  ShieldCheck,
} from '@phosphor-icons/react';
import { useTopicContext } from './topic-context';
import { useProgressStore } from '@/lib/progress/store';

export interface Forge2DNode {
  id: string;
  label: string;
  sublabel?: string;
}

export interface Forge2DWave {
  id: string;
  packet: string;
  mission: string;
  targetNodeId: string;
  outputLabel: string;
  insight: string;
}

export interface Forge2DGameProps {
  id: string;
  title?: string;
  mode?: 'pipeline' | 'memory' | 'streams';
  subtitle?: string;
  nodes?: readonly Forge2DNode[];
  waves?: readonly Forge2DWave[];
}

interface Point {
  x: number;
  y: number;
}

function getStationCoords(count: number): Point[] {
  if (count <= 2) {
    return [
      { x: 320, y: 78 },
      { x: 320, y: 182 },
    ];
  }
  if (count === 3) {
    return [
      { x: 320, y: 58 },
      { x: 320, y: 130 },
      { x: 320, y: 202 },
    ];
  }
  return [
    { x: 265, y: 72 },
    { x: 385, y: 72 },
    { x: 265, y: 188 },
    { x: 385, y: 188 },
  ];
}

export function Forge2DGame({
  id,
  title = '2D Forge Arena',
  mode = 'pipeline',
  subtitle = 'Click the matching 2D station to route each packet safely to the forge anvil.',
  nodes = [],
  waves = [],
}: Forge2DGameProps) {
  const reduce = useReducedMotion();
  const { topicId, requirements } = useTopicContext();
  const gameRecord = useProgressStore((s) => s.progress.topics[topicId]?.games[id]);
  const recordAttempt = useProgressStore((s) => s.recordAttempt);
  const markGameDone = useProgressStore((s) => s.markGameDone);

  const isDone = Boolean(gameRecord?.done);

  const [waveIdx, setWaveIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [artifacts, setArtifacts] = useState<string[]>([]);
  const [beam, setBeam] = useState<{
    nodeIdx: number;
    ok: boolean;
    nonce: number;
  } | null>(null);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [cleared, setCleared] = useState(isDone);

  useEffect(() => {
    if (isDone) {
      setCleared(true);
    }
  }, [isDone]);

  const coords = useMemo(() => getStationCoords(Math.min(nodes.length, 4)), [nodes.length]);
  const visibleNodes = useMemo(() => nodes.slice(0, 4), [nodes]);
  const activeWave = waves[waveIdx];

  const modeBadge =
    mode === 'memory'
      ? '2D Memory Shield'
      : mode === 'streams'
        ? '2D Stream Router'
        : '2D Build Pipeline';

  function handleSelectNode(node: Forge2DNode, idx: number) {
    if (cleared || !activeWave) return;
    if (topicId !== '0.0') {
      recordAttempt(topicId, id);
    }

    const isHit = node.id === activeWave.targetNodeId;
    setBeam((prev) => ({
      nodeIdx: idx,
      ok: isHit,
      nonce: (prev?.nonce ?? 0) + 1,
    }));

    if (isHit) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setScore((s) => s + 100 * nextCombo);
      setArtifacts((prev) => [...prev, activeWave.outputLabel]);
      setFeedback({
        ok: true,
        text: `${activeWave.outputLabel}: ${activeWave.insight}`,
      });

      const isLast = waveIdx >= waves.length - 1;
      if (isLast) {
        setCleared(true);
        if (topicId !== '0.0' && !isDone) {
          markGameDone(topicId, id, requirements);
        }
      } else {
        setTimeout(() => {
          setWaveIdx((w) => Math.min(waves.length - 1, w + 1));
        }, reduce ? 150 : 650);
      }
    } else {
      setCombo(0);
      setFeedback({
        ok: false,
        text: `${node.label} did not match "${activeWave.packet}". Read the mission above and pick another station.`,
      });
    }
  }

  function handleReplay() {
    setWaveIdx(0);
    setScore(0);
    setCombo(0);
    setArtifacts([]);
    setBeam(null);
    setFeedback(null);
    setCleared(false);
  }

  const launcherPos: Point = { x: 85, y: 130 };
  const anvilPos: Point = { x: 555, y: 130 };

  return (
    <section
      aria-label={title}
      data-game-id={id}
      className={`my-10 rounded-2xl border p-5 sm:p-6 transition-colors ${
        isDone || cleared ? 'border-verdigris/70 bg-plate' : 'border-seam bg-plate'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-seam pb-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ember/40 bg-ember/15 text-ember">
            <GameController className="h-4 w-4" weight="fill" aria-hidden="true" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold text-chalk">{title}</span>
              <span className="rounded bg-slab px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-brass border border-seam">
                {modeBadge}
              </span>
            </div>
            <p className="text-xs text-ash">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="num rounded-md border border-seam bg-slab px-2.5 py-1 text-brass">
            Score: {score}
          </span>
          <span className="num inline-flex items-center gap-1 rounded-md border border-seam bg-slab px-2.5 py-1 text-ember">
            <Fire className="h-3.5 w-3.5" weight="fill" aria-hidden="true" />
            {combo}x
          </span>
          {isDone || cleared ? (
            <span className="inline-flex items-center gap-1 rounded-md border border-verdigris/60 bg-verdigris/15 px-2.5 py-1 font-semibold text-verdigris">
              <Check className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />
              Cleared
            </span>
          ) : (
            <span className="num rounded-md border border-seam bg-slab px-2.5 py-1 text-ash">
              Wave {Math.min(waveIdx + 1, waves.length)}/{waves.length}
            </span>
          )}
        </div>
      </div>

      {/* Active 2D Mission HUD */}
      {!cleared && activeWave ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ember/40 bg-slab px-4 py-3">
          <div className="space-y-0.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-ember">
              Incoming Packet: {activeWave.packet}
            </p>
            <p className="text-sm font-medium text-chalk">{activeWave.mission}</p>
          </div>
          <span className="inline-flex items-center gap-1 font-mono text-xs text-ash">
            <Lightning className="h-3.5 w-3.5 text-brass" weight="fill" aria-hidden="true" />
            Click a 2D station below
          </span>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-verdigris/50 bg-verdigris/10 px-4 py-3">
          <div className="flex items-center gap-2 text-sm font-medium text-chalk">
            <ShieldCheck className="h-5 w-5 text-verdigris shrink-0" weight="fill" aria-hidden="true" />
            <span>All {waves.length} waves routed cleanly! Native forge pipeline complete.</span>
          </div>
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex items-center gap-1.5 rounded-lg border border-seam bg-slab px-3 py-1.5 font-mono text-xs text-ash hover:text-chalk transition-colors"
          >
            <ArrowCounterClockwise className="h-3.5 w-3.5" aria-hidden="true" />
            Replay 2D Arena
          </button>
        </div>
      )}

      {/* Interactive 2D SVG Arena */}
      <div className="mt-4 overflow-hidden rounded-xl border border-seam bg-anvil/90 p-2 sm:p-3">
        <svg
          viewBox="0 0 640 260"
          className="h-auto w-full select-none"
          role="img"
          aria-label={`${title} 2D interactive board`}
        >
          <defs>
            <pattern id={`grid-${id}`} width="24" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="rgba(167, 179, 194, 0.08)"
                strokeWidth="1"
              />
            </pattern>
            <filter id={`glow-${id}`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect x="0" y="0" width="640" height="260" rx="12" fill={`url(#grid-${id})`} />

          {/* Pipe lines from Launcher -> Stations -> Anvil */}
          {visibleNodes.map((node, idx) => {
            const pt = coords[idx];
            if (!pt) return null;
            const isBeamed = beam?.nodeIdx === idx;
            const strokeColor = isBeamed
              ? beam.ok
                ? '#39c69a'
                : '#e25c4c'
              : 'rgba(167, 179, 194, 0.25)';

            return (
              <g key={`pipe-${node.id}`}>
                <path
                  d={`M ${launcherPos.x + 48} ${launcherPos.y} C 165 ${launcherPos.y}, 175 ${pt.y}, ${pt.x - 56} ${pt.y}`}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={isBeamed ? 3 : 2}
                  strokeDasharray={isBeamed ? undefined : '5 5'}
                />
                <path
                  d={`M ${pt.x + 56} ${pt.y} C 460 ${pt.y}, 470 ${anvilPos.y}, ${anvilPos.x - 50} ${anvilPos.y}`}
                  fill="none"
                  stroke={isBeamed && beam.ok ? '#39c69a' : 'rgba(167, 179, 194, 0.22)'}
                  strokeWidth={isBeamed && beam.ok ? 3 : 2}
                  strokeDasharray={isBeamed && beam.ok ? undefined : '5 5'}
                />
              </g>
            );
          })}

          {/* Animated 2D Energy Orb on Beam Hit/Miss */}
          {beam && coords[beam.nodeIdx] ? (
            <motion.circle
              key={beam.nonce}
              r={7}
              fill={beam.ok ? '#39c69a' : '#e25c4c'}
              filter={`url(#glow-${id})`}
              initial={
                reduce
                  ? { cx: coords[beam.nodeIdx].x, cy: coords[beam.nodeIdx].y, opacity: 1 }
                  : { cx: launcherPos.x + 40, cy: launcherPos.y, opacity: 1 }
              }
              animate={
                beam.ok
                  ? {
                      cx: [launcherPos.x + 40, coords[beam.nodeIdx].x, anvilPos.x - 40],
                      cy: [launcherPos.y, coords[beam.nodeIdx].y, anvilPos.y],
                      opacity: [1, 1, 0],
                    }
                  : {
                      cx: [launcherPos.x + 40, coords[beam.nodeIdx].x, launcherPos.x + 55],
                      cy: [launcherPos.y, coords[beam.nodeIdx].y, launcherPos.y],
                      opacity: [1, 1, 0],
                    }
              }
              transition={{ duration: reduce ? 0.15 : 0.6, ease: 'easeOut' }}
            />
          ) : null}

          {/* Left: 2D Packet Emitter */}
          <g transform={`translate(${launcherPos.x}, ${launcherPos.y})`}>
            <rect
              x="-54"
              y="-36"
              width="108"
              height="72"
              rx="12"
              fill="#171f26"
              stroke={cleared ? '#39c69a' : '#ff7a33'}
              strokeWidth="2"
            />
            <text
              x="0"
              y="-14"
              textAnchor="middle"
              fill="#9aa7b6"
              fontSize="9"
              fontFamily="monospace"
            >
              SOURCE PACKET
            </text>
            <text
              x="0"
              y="8"
              textAnchor="middle"
              fill="#ece7da"
              fontSize="12"
              fontWeight="bold"
              fontFamily="monospace"
            >
              {cleared ? 'DONE ✓' : (activeWave?.packet ?? '').slice(0, 14)}
            </text>
            <text
              x="0"
              y="24"
              textAnchor="middle"
              fill={cleared ? '#39c69a' : '#ff7a33'}
              fontSize="9"
              fontFamily="monospace"
            >
              {cleared ? '100% ROUTED' : `WAVE ${waveIdx + 1}/${waves.length}`}
            </text>
          </g>

          {/* Center: Interactive 2D Station Nodes */}
          {visibleNodes.map((node, idx) => {
            const pt = coords[idx];
            if (!pt) return null;
            const isActiveBeam = beam?.nodeIdx === idx;
            const borderColor = isActiveBeam
              ? beam.ok
                ? '#39c69a'
                : '#e25c4c'
              : '#364350';
            const fillColor = isActiveBeam
              ? beam.ok
                ? '#16352e'
                : '#351c1d'
              : '#1b242c';

            return (
              <g
                key={node.id}
                transform={`translate(${pt.x}, ${pt.y})`}
                onClick={() => handleSelectNode(node, idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectNode(node, idx);
                  }
                }}
                role="button"
                tabIndex={cleared ? -1 : 0}
                aria-label={`Select 2D station ${node.label}`}
                style={{ cursor: cleared ? 'default' : 'pointer' }}
              >
                <rect
                  x="-56"
                  y="-28"
                  width="112"
                  height="56"
                  rx="11"
                  fill={fillColor}
                  stroke={borderColor}
                  strokeWidth="2"
                />
                <text
                  x="0"
                  y={node.sublabel ? -3 : 4}
                  textAnchor="middle"
                  fill="#ece7da"
                  fontSize="12"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {node.label.slice(0, 15)}
                </text>
                {node.sublabel ? (
                  <text
                    x="0"
                    y="15"
                    textAnchor="middle"
                    fill="#9aa7b6"
                    fontSize="9.5"
                    fontFamily="monospace"
                  >
                    {node.sublabel.slice(0, 18)}
                  </text>
                ) : null}
              </g>
            );
          })}

          {/* Right: 2D Forge Anvil / Output Vault */}
          <g transform={`translate(${anvilPos.x}, ${anvilPos.y})`}>
            <rect
              x="-54"
              y="-46"
              width="108"
              height="92"
              rx="12"
              fill="#171f26"
              stroke={artifacts.length > 0 ? '#39c69a' : '#364350'}
              strokeWidth="2"
            />
            <text
              x="0"
              y="-26"
              textAnchor="middle"
              fill="#9aa7b6"
              fontSize="9"
              fontFamily="monospace"
            >
              OUTPUT ANVIL
            </text>
            {artifacts.length === 0 ? (
              <text
                x="0"
                y="6"
                textAnchor="middle"
                fill="#64748b"
                fontSize="10"
                fontFamily="monospace"
              >
                Awaiting build...
              </text>
            ) : (
              artifacts.slice(-3).map((art, i) => (
                <text
                  key={`${art}-${i}`}
                  x="0"
                  y={-4 + i * 16}
                  textAnchor="middle"
                  fill="#39c69a"
                  fontSize="10"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {art.slice(0, 15)}
                </text>
              ))
            )}
          </g>
        </svg>
      </div>

      {/* Accessible quick-tap station buttons synced with the 2D board */}
      {!cleared ? (
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {visibleNodes.map((node, idx) => (
            <button
              key={node.id}
              type="button"
              onClick={() => handleSelectNode(node, idx)}
              className="rounded-xl border border-seam bg-slab px-3 py-2 text-left hover:border-ember transition-colors"
            >
              <div className="font-mono text-xs font-bold text-chalk">{node.label}</div>
              {node.sublabel ? (
                <div className="font-mono text-[10px] text-ash">{node.sublabel}</div>
              ) : null}
            </button>
          ))}
        </div>
      ) : null}

      {/* Feedback banner */}
      {feedback ? (
        <div
          role="status"
          aria-live="polite"
          className={`mt-3 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
            feedback.ok
              ? 'border-verdigris/50 bg-verdigris/10 text-chalk'
              : 'border-oxide/50 bg-oxide/10 text-oxide'
          }`}
        >
          <span className="font-mono font-semibold">
            {feedback.ok ? 'Forge Hit: ' : 'Deflected: '}
          </span>
          {feedback.text}
        </div>
      ) : null}
    </section>
  );
}

