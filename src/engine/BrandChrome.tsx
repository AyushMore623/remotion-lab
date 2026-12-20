import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, resolveAccent, type AccentToken } from "./brand";
import type { WordTimestamp } from "./schema";

type SceneHeaderProps = {
  readonly index: number;
  readonly total: number;
  readonly label: string;
  readonly accent?: AccentToken;
};

export const BrandSceneHeader: React.FC<SceneHeaderProps> = ({
  index,
  total,
  label,
  accent = "primary",
}) => {
  const frame = useCurrentFrame();
  const accentColor = resolveAccent(accent);
  const pulse = 0.6 + 0.4 * Math.sin(frame * 0.16);

  return (
    <div
      style={{
        position: "absolute",
        top: 96,
        left: BRAND.safeArea.x,
        right: BRAND.safeArea.x,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        opacity: interpolate(frame, [0, 12], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        }),
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "10px 20px",
          borderRadius: 999,
          backgroundColor: "rgba(14, 19, 34, 0.78)",
          border: `1px solid ${accentColor}50`,
        }}
      >
        <div
          style={{
            width: 9,
            height: 9,
            borderRadius: "50%",
            backgroundColor: accentColor,
            opacity: pulse,
            boxShadow: `0 0 12px ${accentColor}`,
          }}
        />
        <span
          style={{
            fontFamily: BRAND.fonts.mono,
            fontSize: 19,
            fontWeight: 700,
            color: accentColor,
            letterSpacing: "0.08em",
          }}
        >
          {String(index + 1).padStart(2, "0")}/{String(total).padStart(2, "0")}
        </span>
        <span
          style={{
            fontFamily: BRAND.fonts.mono,
            fontSize: 18,
            fontWeight: 500,
            color: BRAND.colors.textMuted,
            letterSpacing: "0.05em",
          }}
        >
          {label}
        </span>
      </div>

      {/* Persistent signature brand handle */}
      <div
        style={{
          padding: "10px 18px",
          borderRadius: 999,
          backgroundColor: "rgba(14, 19, 34, 0.66)",
          border: `1px solid ${BRAND.colors.border}`,
          fontFamily: BRAND.fonts.mono,
          fontSize: 19,
          fontWeight: 700,
          color: BRAND.colors.text,
          letterSpacing: "0.02em",
        }}
      >
        {BRAND.handle}
      </div>
    </div>
  );
};

type KaraokeCaptionsProps = {
  readonly words: WordTimestamp[];
  readonly accent?: AccentToken;
};

export const KaraokeCaptions: React.FC<KaraokeCaptionsProps> = ({
  words,
  accent = "primary",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nowMs = (frame / fps) * 1000;
  const accentColor = resolveAccent(accent);

  if (words.length === 0) return null;

  let activeIdx = words.findIndex((w) => nowMs >= w.startMs && nowMs < w.endMs);
  if (activeIdx === -1) {
    if (nowMs < words[0].startMs) activeIdx = 0;
    else activeIdx = words.length - 1;
  }

  // Keep clean single-row chunks of 4 words max
  const chunkSize = 4;
  const chunkStart = Math.floor(activeIdx / chunkSize) * chunkSize;
  const visible = words.slice(chunkStart, chunkStart + chunkSize);

  return (
    <div
      style={{
        position: "absolute",
        left: BRAND.safeArea.x - 16,
        right: BRAND.safeArea.x - 16,
        bottom: 122,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "nowrap",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          padding: "16px 24px",
          borderRadius: 24,
          backgroundColor: "rgba(6, 8, 15, 0.88)",
          border: `1.5px solid ${accentColor}55`,
          boxShadow: "0 18px 50px rgba(0,0,0,0.55)",
          maxWidth: 960,
        }}
      >
        {visible.map((w, i) => {
          const isCurrent = chunkStart + i === activeIdx;
          const isPast = chunkStart + i < activeIdx;
          const localMs = Math.max(0, nowMs - w.startMs);

          return (
            <span
              key={`${w.word}-${chunkStart + i}`}
              style={{
                fontFamily: BRAND.fonts.headline,
                fontSize: 38,
                fontWeight: 900,
                letterSpacing: "-0.02em",
                whiteSpace: "nowrap",
                padding: "6px 14px",
                borderRadius: 12,
                color: isCurrent
                  ? "#06080F"
                  : isPast
                    ? BRAND.colors.text
                    : BRAND.colors.textMuted,
                backgroundColor: isCurrent ? accentColor : "transparent",
                scale: isCurrent
                  ? interpolate(localMs, [0, 120], [0.94, 1.05], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                      output: "perceptual-scale",
                    })
                  : 1,
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const BrandProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const pct = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames - 1)));
  const elapsed = Math.floor(frame / fps);
  const total = Math.round(durationInFrames / fps);
  const fmt = (s: number) =>
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div
      style={{
        position: "absolute",
        left: BRAND.safeArea.x,
        right: BRAND.safeArea.x,
        bottom: 52,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 8,
          fontFamily: BRAND.fonts.mono,
          fontSize: 16,
          letterSpacing: "0.08em",
          color: BRAND.colors.textDim,
        }}
      >
        <span>{BRAND.brandName.toUpperCase()}</span>
        <span style={{ color: BRAND.colors.textMuted }}>
          {fmt(elapsed)} / {fmt(total)}
        </span>
      </div>
      <div
        style={{
          height: 6,
          borderRadius: 999,
          backgroundColor: "rgba(148,163,184,0.18)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${pct * 100}%`,
            height: "100%",
            borderRadius: 999,
            background: `linear-gradient(90deg, ${BRAND.colors.primary}, ${BRAND.colors.secondary}, ${BRAND.colors.success})`,
          }}
        />
      </div>
    </div>
  );
};
