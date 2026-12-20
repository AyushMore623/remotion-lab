import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, resolveAccent } from "../brand";
import type { z } from "zod";
import type { ComparisonTableSceneSchema } from "../schema";

type Props = z.infer<typeof ComparisonTableSceneSchema>;

export const ComparisonTableScene: React.FC<Props> = ({
  eyebrow,
  headline,
  headlineAccent,
  leftHeader,
  rightHeader,
  rows,
  footnote,
  accent,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const accentColor = resolveAccent(accent);
  const stepSpan = Math.floor((durationInFrames * 0.55) / rows.length);

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: BRAND.safeArea.x,
          right: BRAND.safeArea.x,
          top: 215,
          textAlign: "center",
        }}
      >
        {eyebrow ? (
          <div
            style={{
              fontFamily: BRAND.fonts.mono,
              fontSize: 20,
              letterSpacing: "0.12em",
              color: BRAND.colors.primary,
              marginBottom: 14,
            }}
          >
            {eyebrow}
          </div>
        ) : null}
        <div
          style={{
            fontFamily: BRAND.fonts.headline,
            fontSize: 78,
            fontWeight: 900,
            letterSpacing: "-0.04em",
            lineHeight: 0.98,
            color: BRAND.colors.text,
          }}
        >
          {headline}
          {headlineAccent ? (
            <>
              <br />
              <span style={{ color: accentColor }}>{headlineAccent}</span>
            </>
          ) : null}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: BRAND.safeArea.x,
          right: BRAND.safeArea.x,
          top: 495,
          padding: "30px 32px",
          borderRadius: 34,
          backgroundColor: BRAND.colors.surface,
          border: `1.5px solid ${BRAND.colors.border}`,
        }}
      >
        <div
          style={{
            display: "flex",
            paddingBottom: 20,
            marginBottom: 8,
            borderBottom: `1px solid ${BRAND.colors.border}`,
            fontFamily: BRAND.fonts.mono,
            fontSize: 19,
            fontWeight: 700,
          }}
        >
          <span style={{ flex: 1.45, color: BRAND.colors.textDim }}>METRIC</span>
          <span
            style={{
              flex: 0.85,
              textAlign: "center",
              color: BRAND.colors.danger,
            }}
          >
            {leftHeader}
          </span>
          <span
            style={{
              flex: 0.95,
              textAlign: "right",
              color: BRAND.colors.success,
            }}
          >
            {rightHeader}
          </span>
        </div>

        {rows.map((row, idx) => {
          const local = frame - 14 - idx * stepSpan;
          return (
            <div
              key={row.metric}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "28px 0",
                borderBottom:
                  idx < rows.length - 1
                    ? "1px solid rgba(148,163,184,0.1)"
                    : "none",
                opacity: interpolate(local, [0, 12], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
                translate: interpolate(local, [0, 16], ["0px 24px", "0px 0px"], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.spring({ damping: 18 }),
                }),
              }}
            >
              <span
                style={{
                  flex: 1.45,
                  fontFamily: BRAND.fonts.headline,
                  fontSize: 25,
                  fontWeight: 700,
                  color: BRAND.colors.text,
                }}
              >
                {row.metric}
              </span>
              <span
                style={{
                  flex: 0.85,
                  textAlign: "center",
                  fontFamily: BRAND.fonts.mono,
                  fontSize: 23,
                  fontWeight: 700,
                  color: BRAND.colors.danger,
                }}
              >
                {row.left}
              </span>
              <span
                style={{
                  flex: 0.95,
                  textAlign: "right",
                  fontFamily: BRAND.fonts.mono,
                  fontSize: 25,
                  fontWeight: 900,
                  color: BRAND.colors.success,
                }}
              >
                {row.right}
              </span>
            </div>
          );
        })}
      </div>

      {footnote ? (
        <div
          style={{
            position: "absolute",
            left: BRAND.safeArea.x,
            right: BRAND.safeArea.x,
            top: 1210,
            textAlign: "center",
            fontFamily: BRAND.fonts.headline,
            fontSize: 32,
            fontWeight: 600,
            color: BRAND.colors.textMuted,
          }}
        >
          {footnote}
        </div>
      ) : null}
    </>
  );
};
