import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, resolveAccent } from "../brand";
import type { z } from "zod";
import type { PillarsSceneSchema } from "../schema";

type Props = z.infer<typeof PillarsSceneSchema>;

export const PillarsScene: React.FC<Props> = ({
  headline,
  headlineAccent,
  items,
  footnote,
  accent,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const accentColor = resolveAccent(accent);
  const stepSpan = Math.floor((durationInFrames * 0.58) / items.length);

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
            fontSize: 78,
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

      <div
        style={{
          position: "absolute",
          left: BRAND.safeArea.x,
          right: BRAND.safeArea.x,
          top: 410,
          display: "flex",
          flexDirection: "column",
          gap: 28,
        }}
      >
        {items.map((item, idx) => {
          const start = 18 + idx * stepSpan;
          const local = frame - start;
          const c = resolveAccent(item.accent);
          return (
            <div
              key={`${item.tag}-${item.title}`}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 30,
                padding: "30px 34px",
                borderRadius: 30,
                backgroundColor: BRAND.colors.surface,
                border: `2px solid ${local >= 0 ? c : BRAND.colors.border}`,
                boxShadow: local >= 0 ? `0 18px 52px ${c}22` : "none",
                opacity: interpolate(local, [0, 14], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
                translate: interpolate(local, [0, 20], ["-60px 0px", "0px 0px"], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.spring({ damping: 16, stiffness: 140 }),
                }),
              }}
            >
              <div
                style={{
                  minWidth: 100,
                  height: 100,
                  padding: "0 16px",
                  borderRadius: 24,
                  backgroundColor: `${c}20`,
                  border: `2px solid ${c}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: BRAND.fonts.headline,
                  fontSize: 48,
                  fontWeight: 900,
                  color: c,
                }}
              >
                {item.tag}
              </div>
              <div>
                <div
                  style={{
                    fontFamily: BRAND.fonts.mono,
                    fontSize: 28,
                    fontWeight: 800,
                    color: c,
                  }}
                >
                  {item.title}
                </div>
                <div
                  style={{
                    marginTop: 8,
                    fontFamily: BRAND.fonts.headline,
                    fontSize: 30,
                    lineHeight: 1.32,
                    color: BRAND.colors.text,
                  }}
                >
                  {item.description}
                </div>
              </div>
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
            top: 1365,
            textAlign: "center",
            fontFamily: BRAND.fonts.mono,
            fontSize: 24,
            fontWeight: 700,
            color: accentColor,
            opacity: interpolate(
              frame,
              [Math.round(durationInFrames * 0.7), Math.round(durationInFrames * 0.78)],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            ),
          }}
        >
          {footnote}
        </div>
      ) : null}
    </>
  );
};
