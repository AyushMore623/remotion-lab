import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
} from "remotion";
import { Backdrop } from "../components/Backdrop";
import { HudPill } from "../components/HudPill";
import { COLORS, inter, mono, SAFE } from "../theme";

const HeroWords: React.FC = () => {
  const frame = useCurrentFrame();
  const lines = [
    { text: "CODE", color: COLORS.text, delay: 4, size: 164 },
    { text: "IS THE", color: COLORS.textMuted, delay: 14, size: 122 },
    { text: "NEW", color: COLORS.cyan, delay: 24, size: 158 },
    { text: "CAMERA.", color: COLORS.text, delay: 34, size: 148 },
  ];

  const underlineProgress = interpolate(frame, [52, 86], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.x,
        right: SAFE.x,
        top: 290,
        display: "flex",
        flexDirection: "column",
        gap: 6,
      }}
    >
      {lines.map((line, i) => {
        const local = frame - line.delay;
        return (
          <div key={line.text} style={{ overflow: "hidden", paddingBottom: 8 }}>
            <div
              style={{
                fontFamily: inter.fontFamily,
                fontSize: line.size,
                fontWeight: 900,
                lineHeight: 0.94,
                letterSpacing: "-0.045em",
                color: line.color,
                translate: interpolate(
                  local,
                  [0, 22],
                  ["0px 160px", "0px 0px"],
                  {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                    easing: Easing.spring({ damping: 18, stiffness: 140 }),
                  }
                ),
                opacity: interpolate(local, [0, 12], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
              }}
            >
              {line.text}
            </div>
            {i === 3 ? (
              <svg
                width="680"
                height="24"
                viewBox="0 0 680 24"
                style={{ marginTop: 10, display: "block" }}
              >
                <defs>
                  <linearGradient id="t1-ul" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor={COLORS.cyan} />
                    <stop offset="100%" stopColor={COLORS.indigo} />
                  </linearGradient>
                </defs>
                <path
                  d="M 4 14 Q 340 2 676 14"
                  fill="none"
                  stroke="url(#t1-ul)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray="680"
                  strokeDashoffset={680 * (1 - underlineProgress)}
                />
              </svg>
            ) : null}
          </div>
        );
      })}

      <div
        style={{
          marginTop: 34,
          fontFamily: inter.fontFamily,
          fontSize: 40,
          fontWeight: 500,
          lineHeight: 1.35,
          color: COLORS.textMuted,
          maxWidth: 820,
          opacity: interpolate(frame, [62, 82], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
          translate: interpolate(frame, [62, 82], ["0px 26px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 200 }),
          }),
        }}
      >
        Frame-accurate motion graphics rendered directly from React components.
      </div>
    </div>
  );
};

const EasingLab: React.FC = () => {
  const frame = useCurrentFrame();
  const trackWidth = 760;

  // Repeats every 60 frames cleanly
  const loopFrame = frame % 60;
  const springX = interpolate(loopFrame, [4, 48], [0, trackWidth], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 11, stiffness: 130 }),
  });
  const bezierX = interpolate(loopFrame, [4, 48], [0, trackWidth], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const linearX = interpolate(loopFrame, [4, 48], [0, trackWidth], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const curves = [
    {
      name: "SPRING PHYSICS",
      tag: "damping: 11",
      color: COLORS.cyan,
      x: springX,
    },
    {
      name: "CUBIC BEZIER",
      tag: "(0.16, 1, 0.3, 1)",
      color: COLORS.indigo,
      x: bezierX,
    },
    {
      name: "LINEAR",
      tag: "constant velocity",
      color: COLORS.textDim,
      x: linearX,
    },
  ];

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.x,
        right: SAFE.x,
        top: 1090,
        padding: "40px 44px",
        borderRadius: 36,
        backgroundColor: COLORS.card,
        border: `1px solid ${COLORS.border}`,
        boxShadow: "0 30px 90px rgba(0,0,0,0.48)",
        opacity: interpolate(frame, [0, 18], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        translate: interpolate(frame, [0, 22], ["0px 60px", "0px 0px"], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.spring({ damping: 200 }),
        }),
        scale: interpolate(frame, [0, 22], [0.94, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
          output: "perceptual-scale",
        }),
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 32,
        }}
      >
        <span
          style={{
            fontFamily: mono.fontFamily,
            fontSize: 24,
            fontWeight: 700,
            color: COLORS.text,
            letterSpacing: "0.08em",
          }}
        >
          EASING COMPARISON LAB
        </span>
        <span
          style={{
            fontFamily: mono.fontFamily,
            fontSize: 20,
            color: COLORS.cyan,
          }}
        >
          LIVE · 30 FPS
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
        {curves.map((curve) => (
          <div key={curve.name}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 14,
                fontFamily: mono.fontFamily,
                fontSize: 22,
              }}
            >
              <span style={{ color: curve.color, fontWeight: 700 }}>
                {curve.name}
              </span>
              <span style={{ color: COLORS.textDim }}>{curve.tag}</span>
            </div>
            <div
              style={{
                position: "relative",
                height: 16,
                borderRadius: 999,
                backgroundColor: "rgba(255,255,255,0.07)",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: Math.max(0, Math.min(trackWidth + 56, curve.x + 28)),
                  borderRadius: 999,
                  background: `linear-gradient(90deg, ${curve.color}25, ${curve.color})`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: -12,
                  left: 0,
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  backgroundColor: curve.color,
                  translate: `${curve.x}px 0px`,
                  boxShadow: `0 0 28px ${curve.color}AA`,
                  border: "4px solid #0B1020",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const MetricStrip: React.FC = () => {
  const frame = useCurrentFrame();
  const stats = [
    { value: "1080×1920", label: "RESOLUTION" },
    { value: "30 / 60", label: "FPS TARGET" },
    { value: "0", label: "MANUAL KEYFRAMES" },
  ];

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.x,
        right: SAFE.x,
        bottom: SAFE.bottom,
        display: "flex",
        gap: 20,
      }}
    >
      {stats.map((stat, idx) => {
        const local = frame - idx * 7;
        return (
          <div
            key={stat.label}
            style={{
              flex: 1,
              padding: "26px 24px",
              borderRadius: 24,
              backgroundColor: "rgba(15,21,36,0.72)",
              border: `1px solid ${COLORS.border}`,
              opacity: interpolate(local, [0, 16], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              translate: interpolate(local, [0, 18], ["0px 30px", "0px 0px"], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.spring({ damping: 200 }),
              }),
            }}
          >
            <div
              style={{
                fontFamily: mono.fontFamily,
                fontSize: 30,
                fontWeight: 700,
                color: idx === 1 ? COLORS.cyan : COLORS.text,
              }}
            >
              {stat.value}
            </div>
            <div
              style={{
                marginTop: 8,
                fontFamily: mono.fontFamily,
                fontSize: 16,
                letterSpacing: "0.08em",
                color: COLORS.textDim,
              }}
            >
              {stat.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const Tier1Typography: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        scale: interpolate(frame, [265, 300], [1, 1.03], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          output: "perceptual-scale",
        }),
      }}
    >
      <Backdrop accent={COLORS.cyan} secondary={COLORS.indigo} />
      <HudPill
        tier="TIER 01"
        label="MOTION & TYPOGRAPHY"
        accent={COLORS.cyan}
        rightLabel="9:16 · 10S"
      />
      <HeroWords />
      <Sequence from={78} layout="none">
        <EasingLab />
      </Sequence>
      <Sequence from={130} layout="none">
        <MetricStrip />
      </Sequence>
    </AbsoluteFill>
  );
};
