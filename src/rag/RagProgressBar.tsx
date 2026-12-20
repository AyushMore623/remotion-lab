import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, mono, SAFE } from "../theme";

const CHAPTERS = [
  { label: "HOOK", at: 0 },
  { label: "RAG", at: 330 },
  { label: "INDEX", at: 690 },
  { label: "SEARCH", at: 1140 },
  { label: "GENERATE", at: 1590 },
  { label: "IMPACT", at: 2040 },
];

export const RagProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames - 1)));
  const elapsedSec = Math.floor(frame / fps);
  const totalSec = Math.round(durationInFrames / fps);
  const fmt = (s: number) =>
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.x,
        right: SAFE.x,
        bottom: 58,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 10,
          fontFamily: mono.fontFamily,
          fontSize: 16,
          letterSpacing: "0.08em",
          color: COLORS.textDim,
        }}
      >
        <span>EXPLAINER // RAG ARCHITECTURE</span>
        <span style={{ color: COLORS.textMuted }}>
          {fmt(elapsedSec)} / {fmt(totalSec)}
        </span>
      </div>
      <div
        style={{
          position: "relative",
          height: 6,
          borderRadius: 999,
          backgroundColor: "rgba(148,163,184,0.18)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${progress * 100}%`,
            height: "100%",
            borderRadius: 999,
            background: `linear-gradient(90deg, ${COLORS.cyan}, ${COLORS.indigo}, ${COLORS.emerald})`,
          }}
        />
        {CHAPTERS.slice(1).map((ch) => (
          <div
            key={ch.label}
            style={{
              position: "absolute",
              left: `${(ch.at / durationInFrames) * 100}%`,
              top: 0,
              bottom: 0,
              width: 3,
              backgroundColor: COLORS.bg,
            }}
          />
        ))}
      </div>
    </div>
  );
};
