import type { SceneActor } from '@/lib/content/scene-schema';

function MultiLineText({
  text,
  y = 0,
  lineHeight = 24,
  className,
}: {
  text: string;
  y?: number;
  lineHeight?: number;
  className?: string;
}) {
  const lines = text.split('~');
  const startY = y - ((lines.length - 1) * lineHeight) / 2;
  return (
    <text y={startY} className={className}>
      {lines.map((line, idx) => (
        <tspan key={idx} x={0} dy={idx === 0 ? 0 : lineHeight}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

export function ActorSprite({
  actor,
  filterId,
  labelOverride,
}: {
  actor: SceneActor;
  filterId: string;
  labelOverride?: string;
}) {
  const filter = `url(#${filterId})`;
  const label = labelOverride ?? actor.label;
  const w = actor.w ?? 100;
  const h = actor.h ?? 60;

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
          <text y={30}>{label}</text>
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
          <text y={30}>{label}</text>
        </>
      );

    case 'chip':
      return (
        <>
          <g className="scene-ink" filter={filter}>
            <rect x={-48} y={-50} width={96} height={50} rx={6} />
            <path d="M-62 -38H-48M-62 -25H-48M-62 -12H-48M48 -38H62M48 -25H62M48 -12H62" />
          </g>
          <text y={30}>{label}</text>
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
              <path className="m-flat" d="M-10 -59H8" />
            </g>
            <g className="form-binary">
              <rect x={-32} y={-84} width={64} height={62} rx={8} />
              <path className="scene-eye" d="M-10 -70h.1M10 -70h.1" />
              <path d="M-9 -60Q0 -51 9 -60" />
            </g>
          </g>
          <text className="form-code" y={30}>
            {label}
          </text>
          <text className="form-binary" y={-30}>
            1010
          </text>
        </>
      );

    case 'box':
      if (actor.w !== undefined || actor.h !== undefined) {
        return (
          <>
            <g className="scene-ink" filter={filter}>
              <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} />
            </g>
            <MultiLineText text={label} y={6} />
          </>
        );
      }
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
          <text y={30}>{label}</text>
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
          <text y={30}>{label}</text>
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
          <text y={30}>{label}</text>
        </>
      );

    case 'note': {
      const lines = label.split('~');
      const maxChars = Math.max(...lines.map((l) => l.length), 4);
      const nw = Math.max(actor.w ?? 0, maxChars * 12 + 24);
      const nh = Math.max(actor.h ?? 0, lines.length > 1 ? lines.length * 26 + 16 : 40);
      return (
        <>
          <g className="scene-ink" filter={filter}>
            <rect x={-nw / 2} y={-nh / 2} width={nw} height={nh} rx={10} />
          </g>
          <MultiLineText text={label} y={7} />
        </>
      );
    }

    case 'file': {
      const fw = actor.w ?? 64;
      const fh = actor.h ?? 78;
      const fold = 16;
      return (
        <>
          <g className="scene-ink" filter={filter}>
            <path
              d={`M${-fw / 2} ${-fh / 2}H${fw / 2 - fold}L${fw / 2} ${-fh / 2 + fold}V${fh / 2}H${-fw / 2}ZM${fw / 2 - fold} ${-fh / 2}V${-fh / 2 + fold}H${fw / 2}`}
            />
            <path d={`M${-fw / 4} -4H${fw / 4}M${-fw / 4} 10H${fw / 6}`} />
          </g>
          <MultiLineText text={label} y={fh / 2 + 22} />
        </>
      );
    }

    case 'term': {
      const tw = actor.w ?? 160;
      const th = actor.h ?? 90;
      return (
        <>
          <g className="scene-ink" filter={filter}>
            <rect x={-tw / 2} y={-th / 2} width={tw} height={th} rx={8} />
            <path d={`M${-tw / 2} ${-th / 2 + 22}H${tw / 2}`} />
          </g>
          <MultiLineText text={label} y={14} />
        </>
      );
    }

    case 'folder': {
      const dw = actor.w ?? 96;
      const dh = actor.h ?? 70;
      return (
        <>
          <g className="scene-ink" filter={filter}>
            <path
              d={`M${-dw / 2} ${-dh / 2}H${-dw / 6}L0 ${-dh / 2 + 12}H${dw / 2}V${dh / 2}H${-dw / 2}Z`}
            />
          </g>
          <MultiLineText text={label} y={8} />
        </>
      );
    }

    case 'gear': {
      const r = Math.min(w, h) / 2 || 28;
      return (
        <>
          <g className="scene-ink scene-gear-spin" filter={filter}>
            <circle cx={0} cy={0} r={r} />
            <circle cx={0} cy={0} r={r * 0.35} />
            <path
              d={`M0 ${-r - 6}V${r + 6}M${-r - 6} 0H${r + 6}M${-r * 0.75} ${-r * 0.75}L${r * 0.75} ${r * 0.75}M${r * 0.75} ${-r * 0.75}L${-r * 0.75} ${r * 0.75}`}
            />
          </g>
          <MultiLineText text={label} y={r + 28} />
        </>
      );
    }

    case 'shield':
      return (
        <>
          <g className="scene-ink" filter={filter}>
            <path d="M0 -42L34 -28V4C34 26 16 40 0 46C-16 40 -34 26 -34 4V-28Z" />
          </g>
          <MultiLineText text={label} y={6} />
        </>
      );

    case 'bug':
      return (
        <>
          <g className="scene-ink" filter={filter}>
            <ellipse cx={0} cy={0} rx={22} ry={28} />
            <path d="M-22 -10L-36 -18M-22 0H-38M-22 10L-36 18M22 -10L36 -18M22 0H38M22 10L36 18M-8 -28L-14 -40M8 -28L14 -40" />
            <path className="scene-eye" d="M-7 -12h.1M7 -12h.1" />
          </g>
          <MultiLineText text={label} y={48} />
        </>
      );

    case 'arrow': {
      const dx = actor.w ?? 60;
      const dy = actor.h ?? 0;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const px = -uy;
      const py = ux;
      const tipX = dx;
      const tipY = dy;
      const back = 12;
      const wing = 7;
      return (
        <>
          <g className="scene-ink" filter={filter}>
            <path d={`M0 0L${tipX} ${tipY}`} />
            <path
              fill="none"
              d={`M${tipX - ux * back + px * wing} ${tipY - uy * back + py * wing}L${tipX} ${tipY}L${tipX - ux * back - px * wing} ${tipY - uy * back - py * wing}`}
            />
          </g>
          {label ? <MultiLineText text={label} y={dy / 2 - 14} /> : null}
        </>
      );
    }

    case 'person':
      return (
        <>
          <g className="scene-ink" filter={filter}>
            <circle cx={0} cy={-44} r={18} />
            <path d="M0 -26V14L-14 44M0 14L14 44M-22 -12H22" />
            <path className="scene-eye" d="M-6 -47h.1M6 -47h.1" />
            <path className="m-ok" d="M-7 -37Q0 -31 7 -37" />
            <path className="m-sad" d="M-7 -34Q0 -40 7 -34" />
            <path className="m-flat" d="M-7 -36H7" />
          </g>
          <MultiLineText text={label} y={66} />
        </>
      );

    case 'lock':
      return (
        <>
          <g className="scene-ink" filter={filter}>
            <rect x={-26} y={-10} width={52} height={42} rx={8} />
            <path
              className="m-ok"
              fill="none"
              d="M-16 -10V-24A16 16 0 0 1 16 -24V-10"
            />
            <path
              className="m-open"
              fill="none"
              d="M-16 -10V-28A16 16 0 0 1 16 -28V-20"
            />
            <circle cx={0} cy={11} r={4} />
          </g>
          <MultiLineText text={label} y={54} />
        </>
      );

    case 'tag': {
      const tw = Math.max(actor.w ?? 0, label.length * 11 + 28);
      return (
        <>
          <g className="scene-ink" filter={filter}>
            <path
              d={`M${-tw / 2} -18H${tw / 2 - 12}L${tw / 2} 0L${tw / 2 - 12} 18H${-tw / 2}Z`}
            />
            <circle cx={-tw / 2 + 12} cy={0} r={3} />
          </g>
          <MultiLineText text={label} y={6} />
        </>
      );
    }
  }
}
