import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { BRAND, resolveAccent } from "../brand";
import type { z } from "zod";
import type { SummaryCtaSceneSchema } from "../schema";

type Props = z.infer<typeof SummaryCtaSceneSchema>;

export const SummaryCtaScene: React.FC<Props> = ({
  headline,
  headlineAccent,
  cheatSheet,
  ctaKeyword,
  ctaText,
  accent,
}) => {
  const frame = useCurrentFrame();
  const accentColor = resolveAccent(accent);

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: BRAND.safeArea.x,
          right: BRAND.safeArea.x,
          top: 225,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: BRAND.fonts.mono,
            fontSize: 20,
            letterSpacing: "0.14em",
            color: BRAND.colors.primary,
            marginBottom: 14,
          }}
        >
          SAVE THIS CHEAT SHEET
        </div>
        <div
          style={{
            fontFamily: BRAND.fonts.headline,
            fontSize: 82,
            fontWeight: 900,
            letterSpacing: "-0.04em",
            lineHeight: 0.98,
            color: BRAND.colors.text,
          }}
        >
          {headline}
          <br />
          <span style={{ color: accentColor }}>{headlineAccent}</span>
        </div>
      </div>

      {/* Cheat sheet bullets */}
      <div
        style={{
          position: "absolute",
          left: BRAND.safeArea.x,
          right: BRAND.safeArea.x,
          top: 495,
          padding: "32px 36px",
          borderRadius: 32,
          backgroundColor: BRAND.colors.surface,
          border: `1.5px solid ${BRAND.colors.border}`,
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        {cheatSheet.map((line, i) => {
          const local = frame - 12 - i * 14;
          return (
            <div
              key={line}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
                opacity: interpolate(local, [0, 14], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
                translate: interpolate(local, [0, 16], ["24px 0px", "0px 0px"], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.spring({ damping: 18 }),
                }),
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  flexShrink: 0,
                  backgroundColor: `${accentColor}22`,
                  border: `1.5px solid ${accentColor}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: BRAND.fonts.mono,
                  fontSize: 22,
                  fontWeight: 900,
                  color: accentColor,
                }}
              >
                {i + 1}
              </div>
              <div
                style={{
                  fontFamily: BRAND.fonts.headline,
                  fontSize: 32,
                  fontWeight: 700,
                  color: BRAND.colors.text,
                  lineHeight: 1.25,
                }}
              >
                {line}
              </div>
            </div>
          );
        })}
      </div>

      {/* CTA Card */}
      <div
        style={{
          position: "absolute",
          left: BRAND.safeArea.x,
          right: BRAND.safeArea.x,
          top: 990,
          padding: "46px 40px",
          borderRadius: 36,
          background:
            "linear-gradient(135deg, rgba(34,211,238,0.16), rgba(52,211,153,0.18))",
          border: `2px solid ${accentColor}88`,
          textAlign: "center",
          boxShadow: `0 0 70px ${accentColor}24`,
          scale: interpolate(frame, [62, 82], [0.92, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 15 }),
            output: "perceptual-scale",
          }),
          opacity: interpolate(frame, [62, 78], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <div
          style={{
            fontFamily: BRAND.fonts.mono,
            fontSize: 22,
            letterSpacing: "0.1em",
            color: BRAND.colors.textMuted,
          }}
        >
          COMMENT KEYWORD
        </div>
        <div
          style={{
            marginTop: 14,
            display: "inline-block",
            padding: "14px 40px",
            borderRadius: 20,
            backgroundColor: accentColor,
            fontFamily: BRAND.fonts.mono,
            fontSize: 52,
            fontWeight: 900,
            letterSpacing: "0.08em",
            color: "#06080F",
          }}
        >
          "{ctaKeyword}"
        </div>
        <div
          style={{
            marginTop: 22,
            fontFamily: BRAND.fonts.headline,
            fontSize: 32,
            fontWeight: 700,
            color: BRAND.colors.text,
          }}
        >
          {ctaText}
        </div>
        <div
          style={{
            marginTop: 24,
            fontFamily: BRAND.fonts.mono,
            fontSize: 22,
            fontWeight: 700,
            color: BRAND.colors.primary,
          }}
        >
          FOLLOW {BRAND.handle}
        </div>
      </div>
    </>
  );
};
