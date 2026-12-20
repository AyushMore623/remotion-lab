import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { BRAND, resolveAccent } from "../brand";
import type { z } from "zod";
import type { KineticTitleSceneSchema } from "../schema";

type Props = z.infer<typeof KineticTitleSceneSchema>;

export const KineticTitleScene: React.FC<Props> = ({
  eyebrow,
  lines,
  subtitle,
  badge,
  accent,
}) => {
  const frame = useCurrentFrame();
  const accentColor = resolveAccent(accent);

  return (
    <div
      style={{
        position: "absolute",
        left: BRAND.safeArea.x,
        right: BRAND.safeArea.x,
        top: 320,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
      }}
    >
      {eyebrow ? (
        <div
          style={{
            fontFamily: BRAND.fonts.mono,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: accentColor,
            marginBottom: 26,
            opacity: interpolate(frame, [0, 14], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          {eyebrow}
        </div>
      ) : null}

      {lines.map((line, i) => {
        const local = frame - 6 - i * 11;
        const c = line.accent ? resolveAccent(line.accent) : BRAND.colors.text;
        return (
          <div key={line.text} style={{ overflow: "hidden", paddingBottom: 10 }}>
            <div
              style={{
                fontFamily: BRAND.fonts.headline,
                fontSize: lines.length >= 4 ? 104 : 118,
                fontWeight: 900,
                lineHeight: 0.96,
                letterSpacing: "-0.045em",
                color: c,
                translate: interpolate(local, [0, 20], ["0px 130px", "0px 0px"], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.spring({ damping: 18, stiffness: 140 }),
                }),
                opacity: interpolate(local, [0, 10], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
              }}
            >
              {line.text}
            </div>
          </div>
        );
      })}

      {/* Animated SVG sweep underline */}
      <svg
        width="640"
        height="22"
        viewBox="0 0 640 22"
        style={{ marginTop: 18, marginBottom: 38 }}
      >
        <path
          d="M 4 12 Q 320 2 636 12"
          fill="none"
          stroke={accentColor}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray="640"
          strokeDashoffset={
            640 *
            (1 -
              interpolate(frame, [32, 62], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              }))
          }
        />
      </svg>

      <div
        style={{
          fontFamily: BRAND.fonts.headline,
          fontSize: 40,
          fontWeight: 500,
          lineHeight: 1.38,
          color: BRAND.colors.textMuted,
          maxWidth: 840,
          opacity: interpolate(frame, [42, 60], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {subtitle}
      </div>

      {badge ? (
        <div
          style={{
            marginTop: 52,
            padding: "16px 30px",
            borderRadius: 999,
            backgroundColor: `${accentColor}1E`,
            border: `1.5px solid ${accentColor}77`,
            fontFamily: BRAND.fonts.mono,
            fontSize: 22,
            fontWeight: 700,
            color: accentColor,
            letterSpacing: "0.08em",
            opacity: interpolate(frame, [62, 80], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          {badge}
        </div>
      ) : null}
    </div>
  );
};
