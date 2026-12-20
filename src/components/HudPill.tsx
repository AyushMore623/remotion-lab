import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { COLORS, mono, SAFE } from "../theme";

type HudPillProps = {
  readonly tier: string;
  readonly label: string;
  readonly accent?: string;
  readonly rightLabel?: string;
};

export const HudPill: React.FC<HudPillProps> = ({
  tier,
  label,
  accent = COLORS.cyan,
  rightLabel,
}) => {
  const frame = useCurrentFrame();
  const pulse = 0.78 + 0.22 * Math.sin(frame * 0.16);

  return (
    <div
      style={{
        position: "absolute",
        top: SAFE.top - 24,
        left: SAFE.x,
        right: SAFE.x,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        opacity: interpolate(frame, [0, 14], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        }),
        translate: interpolate(frame, [0, 14], ["0px -18px", "0px 0px"], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.spring({ damping: 200 }),
        }),
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "12px 22px",
          borderRadius: 999,
          backgroundColor: "rgba(15, 21, 36, 0.72)",
          border: `1px solid ${accent}48`,
          backdropFilter: "blur(12px)",
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: accent,
            opacity: pulse,
            boxShadow: `0 0 14px ${accent}`,
          }}
        />
        <span
          style={{
            fontFamily: mono.fontFamily,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "0.08em",
            color: accent,
          }}
        >
          {tier}
        </span>
        <span
          style={{
            fontFamily: mono.fontFamily,
            fontSize: 21,
            fontWeight: 500,
            letterSpacing: "0.04em",
            color: COLORS.textMuted,
          }}
        >
          // {label}
        </span>
      </div>

      {rightLabel ? (
        <div
          style={{
            fontFamily: mono.fontFamily,
            fontSize: 20,
            fontWeight: 600,
            color: COLORS.textDim,
            letterSpacing: "0.06em",
          }}
        >
          {rightLabel}
        </div>
      ) : null}
    </div>
  );
};
