import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { HudPill } from "../components/HudPill";
import { COLORS, inter, mono, SAFE } from "../theme";

const ROWS = [
  { metric: "PRIVATE DATA ACCURACY", before: "24%", after: "94%" },
  { metric: "HALLUCINATION RISK", before: "HIGH", after: "MINIMAL" },
  { metric: "RETRAINING COST", before: "$$$", after: "NONE" },
  { metric: "SOURCE CITATIONS", before: "✕ NO", after: "✓ VERIFIED" },
];

export const Scene6Summary: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill>
      <Backdrop accent={COLORS.emerald} secondary={COLORS.cyan} />
      <HudPill
        tier="06 / 06"
        label="SUMMARY & IMPACT"
        accent={COLORS.emerald}
        rightLabel="1:08 – 1:20"
      />

      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 225,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: mono.fontFamily,
            fontSize: 21,
            letterSpacing: "0.12em",
            color: COLORS.cyan,
            marginBottom: 14,
          }}
        >
          ILLUSTRATIVE BENCHMARK
        </div>
        <div
          style={{
            fontFamily: inter.fontFamily,
            fontSize: 82,
            fontWeight: 900,
            letterSpacing: "-0.04em",
            lineHeight: 0.98,
            color: COLORS.text,
          }}
        >
          Why Every AI App
          <br />
          <span style={{ color: COLORS.emerald }}>Uses RAG</span>
        </div>
      </div>

      {/* Comparison Scoreboard */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 495,
          padding: "30px 32px",
          borderRadius: 34,
          backgroundColor: COLORS.card,
          border: `1.5px solid ${COLORS.border}`,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            paddingBottom: 20,
            marginBottom: 10,
            borderBottom: `1px solid ${COLORS.border}`,
            fontFamily: mono.fontFamily,
            fontSize: 19,
            fontWeight: 700,
          }}
        >
          <span style={{ flex: 1.5, color: COLORS.textDim }}>METRIC</span>
          <span style={{ flex: 0.75, textAlign: "center", color: COLORS.rose }}>
            NO RAG
          </span>
          <span style={{ flex: 0.95, textAlign: "right", color: COLORS.emerald }}>
            WITH RAG
          </span>
        </div>

        {ROWS.map((row, idx) => {
          const local = frame - 18 - idx * 24;
          return (
            <div
              key={row.metric}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "28px 0",
                borderBottom:
                  idx < ROWS.length - 1
                    ? `1px solid rgba(148,163,184,0.1)`
                    : "none",
                opacity: interpolate(local, [0, 14], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
                translate: interpolate(local, [0, 18], ["0px 26px", "0px 0px"], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.spring({ damping: 18 }),
                }),
              }}
            >
              <span
                style={{
                  flex: 1.5,
                  fontFamily: inter.fontFamily,
                  fontSize: 24,
                  fontWeight: 700,
                  color: COLORS.text,
                }}
              >
                {row.metric}
              </span>
              <span
                style={{
                  flex: 0.75,
                  textAlign: "center",
                  fontFamily: mono.fontFamily,
                  fontSize: 24,
                  fontWeight: 700,
                  color: COLORS.rose,
                }}
              >
                {row.before}
              </span>
              <span
                style={{
                  flex: 0.95,
                  textAlign: "right",
                  fontFamily: mono.fontFamily,
                  fontSize: 26,
                  fontWeight: 900,
                  color: COLORS.emerald,
                }}
              >
                {row.after}
              </span>
            </div>
          );
        })}
      </div>

      {/* Big Closing Lockup */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 1135,
          padding: "56px 42px",
          borderRadius: 38,
          background:
            "linear-gradient(135deg, rgba(34,211,238,0.14), rgba(52,211,153,0.16))",
          border: `2px solid ${COLORS.emerald}77`,
          textAlign: "center",
          opacity: interpolate(frame, [168, 190], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          scale: interpolate(frame, [168, 194], [0.9, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 15 }),
            output: "perceptual-scale",
          }),
          boxShadow: `0 0 80px ${COLORS.emerald}24`,
        }}
      >
        <div
          style={{
            fontFamily: inter.fontFamily,
            fontSize: 84,
            fontWeight: 900,
            letterSpacing: "-0.04em",
            lineHeight: 0.98,
            color: COLORS.text,
          }}
        >
          STOP GUESSING.
        </div>
        <div
          style={{
            marginTop: 14,
            fontFamily: inter.fontFamily,
            fontSize: 78,
            fontWeight: 900,
            letterSpacing: "-0.04em",
            lineHeight: 0.98,
            color: COLORS.emerald,
          }}
        >
          GROUND YOUR AI.
        </div>
        <div
          style={{
            marginTop: 32,
            fontFamily: mono.fontFamily,
            fontSize: 21,
            letterSpacing: "0.1em",
            color: COLORS.textMuted,
          }}
        >
          INDEX · RETRIEVE · AUGMENT · GENERATE
        </div>
      </div>

      {/* Subtle footer credit */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 1620,
          textAlign: "center",
          fontFamily: mono.fontFamily,
          fontSize: 20,
          letterSpacing: "0.08em",
          color: COLORS.textDim,
          opacity: interpolate(frame, [215, 240], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        80S MOTION EXPLAINER · BUILT WITH REMOTION 4
      </div>
    </AbsoluteFill>
  );
};
