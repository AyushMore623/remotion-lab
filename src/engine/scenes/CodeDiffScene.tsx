import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, resolveAccent } from "../brand";
import type { z } from "zod";
import type { CodeDiffSceneSchema } from "../schema";

type Props = z.infer<typeof CodeDiffSceneSchema>;

export const CodeDiffScene: React.FC<Props> = ({
  headline,
  headlineAccent,
  fileName,
  badTitle,
  badCode,
  goodTitle,
  goodCode,
  takeaway,
  accent,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const accentColor = resolveAccent(accent);
  const goodAt = Math.round(durationInFrames * 0.34);

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: BRAND.safeArea.x,
          right: BRAND.safeArea.x,
          top: 205,
        }}
      >
        <div
          style={{
            fontFamily: BRAND.fonts.headline,
            fontSize: 74,
            fontWeight: 900,
            letterSpacing: "-0.04em",
            lineHeight: 1.0,
            color: BRAND.colors.text,
          }}
        >
          {headline}{" "}
          {headlineAccent ? (
            <span style={{ color: accentColor }}>{headlineAccent}</span>
          ) : null}
        </div>
      </div>

      {/* Bad Code Window */}
      <div
        style={{
          position: "absolute",
          left: BRAND.safeArea.x,
          right: BRAND.safeArea.x,
          top: 405,
          borderRadius: 28,
          backgroundColor: "#0B1020",
          border: `1.5px solid ${BRAND.colors.danger}66`,
          overflow: "hidden",
          opacity: interpolate(frame, [6, 20], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <div
          style={{
            padding: "16px 26px",
            backgroundColor: "rgba(251,113,133,0.1)",
            borderBottom: `1px solid ${BRAND.colors.danger}44`,
            display: "flex",
            justifyContent: "space-between",
            fontFamily: BRAND.fonts.mono,
            fontSize: 19,
            fontWeight: 700,
          }}
        >
          <span style={{ color: BRAND.colors.danger }}>✕ {badTitle}</span>
          <span style={{ color: BRAND.colors.textDim }}>{fileName}</span>
        </div>
        <div
          style={{
            padding: "24px 28px",
            fontFamily: BRAND.fonts.mono,
            fontSize: 22,
            lineHeight: 1.62,
            color: "#FDA4AF",
          }}
        >
          {badCode.map((line, i) => (
            <div key={i} style={{ whiteSpace: "pre" }}>
              {line}
            </div>
          ))}
        </div>
      </div>

      {/* Good Code Window */}
      <div
        style={{
          position: "absolute",
          left: BRAND.safeArea.x,
          right: BRAND.safeArea.x,
          top: 840,
          borderRadius: 28,
          backgroundColor: "#09151B",
          border: `2px solid ${BRAND.colors.success}`,
          boxShadow: `0 0 46px ${BRAND.colors.success}22`,
          overflow: "hidden",
          opacity: interpolate(frame, [goodAt, goodAt + 16], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [goodAt, goodAt + 20], ["0px 36px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 16 }),
          }),
        }}
      >
        <div
          style={{
            padding: "16px 26px",
            backgroundColor: "rgba(52,211,153,0.12)",
            borderBottom: `1px solid ${BRAND.colors.success}44`,
            display: "flex",
            justifyContent: "space-between",
            fontFamily: BRAND.fonts.mono,
            fontSize: 19,
            fontWeight: 700,
          }}
        >
          <span style={{ color: BRAND.colors.success }}>✓ {goodTitle}</span>
          <span style={{ color: BRAND.colors.textDim }}>{fileName}</span>
        </div>
        <div
          style={{
            padding: "24px 28px",
            fontFamily: BRAND.fonts.mono,
            fontSize: 22,
            lineHeight: 1.62,
            color: "#6EE7B7",
          }}
        >
          {goodCode.map((line, i) => (
            <div key={i} style={{ whiteSpace: "pre" }}>
              {line}
            </div>
          ))}
        </div>
      </div>

      {takeaway ? (
        <div
          style={{
            position: "absolute",
            left: BRAND.safeArea.x,
            right: BRAND.safeArea.x,
            top: 1360,
            textAlign: "center",
            fontFamily: BRAND.fonts.headline,
            fontSize: 34,
            fontWeight: 700,
            color: BRAND.colors.text,
            opacity: interpolate(
              frame,
              [Math.round(durationInFrames * 0.68), Math.round(durationInFrames * 0.76)],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            ),
          }}
        >
          {takeaway}
        </div>
      ) : null}
    </>
  );
};
