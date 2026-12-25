import React from "react";
import { useCurrentFrame } from "remotion";

export type MoMode = "idle" | "run" | "hop" | "perched";

/**
 * Mo, the MRB Motion mascot (square pixel style).
 * Supports `idle`, `run` (leg stride + speed trail), `hop` (horizon bounce), and `perched` (sitting atop cards).
 */
export const Mo: React.FC<{ size?: number; mode?: MoMode; showGroundShadow?: boolean }> = ({
  size = 220,
  mode = "idle",
  showGroundShadow = true,
}) => {
  const frame = useCurrentFrame();
  const isRun = mode === "run";
  const isHop = mode === "hop";

  const bob = isRun
    ? Math.sin(frame * 0.75) * 2.2
    : isHop
      ? -Math.abs(Math.sin(frame * 0.24)) * 5.5
      : Math.floor(frame / 9) % 2 === 0
        ? 0
        : -2;

  const stride = isRun ? Math.sin(frame * 0.85) * 2.5 : 0;
  const cycle = frame % 108;
  const lid = isRun ? -10 : cycle > 78 && cycle < 92 ? 0 : -8;
  const blink = cycle > 74 && cycle < 86 ? 0.15 : 1;
  const sp = isRun ? Math.floor(frame / 3) % 4 : Math.floor(frame / 7) % 3;

  return (
    <svg width={size} height={size * 0.92} viewBox="1 10 62 52" shapeRendering="crispEdges">
      {/* Speed trails (accentuated when Mo runs) */}
      <g stroke="#D97757" strokeWidth={2} fill="none" opacity={isRun ? 0.9 : 0.7}>
        <path d={`M${4 - sp} 32h${isRun ? 8 : 6}`} />
        <path d={`M${3 - sp} 38h${isRun ? 9 : 7}`} />
        <path d={`M${5 - sp} 44h${isRun ? 7 : 5}`} />
        {isRun && sp % 2 === 0 ? <rect x={1 - sp} y={35} width={2} height={2} fill="#D97757" stroke="none" /> : null}
      </g>

      {showGroundShadow ? <rect x="16" y="56" width="32" height="2" fill="#E3E0D5" /> : null}

      <g transform={`translate(0 ${bob})`}>
        <g fill="#2B2926">
          <rect x={19 - stride * 0.5} y="46" width="4" height={isRun && stride > 0 ? 6 : 8} />
          <rect x={26 + stride * 0.5} y="46" width="4" height={isRun && stride < 0 ? 6 : 8} />
          <rect x={34 - stride * 0.5} y="46" width="4" height={isRun && stride > 0 ? 6 : 8} />
          <rect x={41 + stride * 0.5} y="46" width="4" height={isRun && stride < 0 ? 6 : 8} />
        </g>
        <g fill="#C15F3C">
          <rect x="11" y="33" width="5" height="7" />
          <rect x="48" y="33" width="5" height="7" />
        </g>
        <rect x="16" y="24" width="32" height="22" fill="#D97757" />
        <g fill="#2B2926">
          <rect x="24" y={34.5 - 3.5 * blink} width="3" height={7 * blink} />
          <rect x="37" y={34.5 - 3.5 * blink} width="3" height={7 * blink} />
        </g>
        <g transform={`rotate(${lid} 16 24)`}>
          <clipPath id="mo-lid">
            <rect x="16" y="16" width="32" height="8" />
          </clipPath>
          <rect x="16" y="16" width="32" height="8" fill="#2B2926" />
          <g clipPath="url(#mo-lid)" fill="#FAF9F5">
            <path d="M16 24h4l4-8h-4z" />
            <path d="M24 24h4l4-8h-4z" />
            <path d="M32 24h4l4-8h-4z" />
            <path d="M40 24h4l4-8h-4z" />
          </g>
        </g>
        <rect x="16" y="23" width="32" height="3" fill="#2B2926" />
      </g>
    </svg>
  );
};
