import type { SceneActor } from '@/lib/content/scene-schema';

export function ActorSprite({
  actor,
  filterId,
}: {
  actor: SceneActor;
  filterId: string;
}) {
  const filter = `url(#${filterId})`;

  switch (actor.type) {
    case 'guard':
      return (
        <>
          <g className="scene-ink" filter={filter}>
            <circle cx={0} cy={-125} r={22} />
            <path d="M-25 -143H25M-15 -143V-158H15V-143M-8 -116Q0 -111 8 -116M0 -103V-45L-18 0M0 -45L18 0M0 -85L25 -63" />
            <path className="scene-eye" d="M-8 -128h.1M8 -128h.1" />
            <circle cx={33} cy={-54} r={12} />
            <g className="pose-stop">
              <path d="M0 -90H-40" />
              <circle cx={-47} cy={-90} r={9} />
            </g>
            <g className="pose-go">
              <path d="M0 -90L-30 -118" />
            </g>
          </g>
          <text y={30}>{actor.label}</text>
        </>
      );

    case 'machine':
      return (
        <>
          <g className="scene-ink" filter={filter}>
            <rect x={-45} y={-105} width={90} height={105} rx={10} />
            <path d="M-25 -105L-38 -132H38L25 -105" />
            <g className="scene-gear">
              <circle cx={-14} cy={-68} r={15} />
              <path d="M-14 -90V-46M-36 -68H8" />
            </g>
            <g className="scene-gear">
              <circle cx={17} cy={-32} r={12} />
              <path d="M17 -50V-14M-1 -32H35" />
            </g>
          </g>
          <text y={30}>{actor.label}</text>
        </>
      );

    case 'chip':
      return (
        <>
          <g className="scene-ink" filter={filter}>
            <rect x={-48} y={-50} width={96} height={50} rx={6} />
            <path d="M-62 -38H-48M-62 -25H-48M-62 -12H-48M48 -38H62M48 -25H62M48 -12H62" />
          </g>
          <text y={30}>{actor.label}</text>
        </>
      );

    case 'code':
      return (
        <>
          <g className="scene-ink" filter={filter}>
            <path className="scene-leg" d="M-12 -22V0H-22" />
            <path className="scene-leg" d="M12 -22V0H22" />
            <g className="form-code">
              <path d="M-32 -96H14L32 -78V-22H-32ZM14 -96V-78H32M-18 -44H18M-18 -33H8" />
              <path className="scene-eye" d="M-11 -74h.1M9 -74h.1" />
              <path className="m-ok" d="M-10 -62Q-1 -52 8 -62" />
              <path className="m-sad" d="M-10 -56Q-1 -66 8 -56" />
            </g>
            <g className="form-binary">
              <rect x={-32} y={-84} width={64} height={62} rx={8} />
              <path className="scene-eye" d="M-10 -70h.1M10 -70h.1" />
              <path d="M-9 -60Q0 -51 9 -60" />
            </g>
          </g>
          <text className="form-code" y={30}>
            {actor.label}
          </text>
          <text className="form-binary" y={-30}>
            1010
          </text>
        </>
      );

    case 'box':
      return (
        <>
          <g className="scene-ink" filter={filter}>
            <rect x={-48} y={-76} width={96} height={76} rx={6} />
          </g>
          <text className="s-full" y={-30}>
            data
          </text>
          <text className="s-freed" y={-30}>
            freed
          </text>
          <text y={30}>{actor.label}</text>
        </>
      );

    case 'sweeper':
      return (
        <>
          <g className="scene-ink" filter={filter}>
            <circle cx={0} cy={-125} r={22} />
            <path d="M0 -103V-45L-18 0M0 -45L18 0M0 -88L28 -70M0 -80L22 -58M12 -92L52 -12M52 -12L38 0M52 -12L52 2M52 -12L66 -2M-8 -116Q0 -111 8 -116" />
            <path className="scene-eye" d="M-8 -128h.1M8 -128h.1" />
          </g>
          <text y={30}>{actor.label}</text>
        </>
      );

    case 'brace':
      return (
        <>
          <g className="scene-ink" filter={filter}>
            <path
              fill="none"
              style={{ fill: 'none', strokeWidth: 6 }}
              d="M-14 -130C14 -130 -6 -76 18 -65C-6 -54 14 0 -14 0"
            />
          </g>
          <text y={30}>{actor.label}</text>
        </>
      );

    case 'note': {
      const w = actor.label.length * 12 + 24;
      return (
        <>
          <g className="scene-ink" filter={filter}>
            <rect x={-w / 2} y={-20} width={w} height={40} rx={10} />
          </g>
          <text y={8}>{actor.label}</text>
        </>
      );
    }
  }
}

