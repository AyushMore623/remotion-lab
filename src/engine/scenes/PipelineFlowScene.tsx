import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, resolveAccent } from "../brand";
import type { z } from "zod";
import type { PipelineFlowSceneSchema } from "../schema";

type Props = z.infer<typeof PipelineFlowSceneSchema>;

export const PipelineFlowScene: React.FC<Props> = ({
  headline,
  headlineAccent,
  subtitle,
  steps,
  accent,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const accentColor = resolveAccent(accent);

  const count = steps.length;
  const topY = 58;
  const spacing = count === 5 ? 166 : count === 4 ? 205 : 250;
  const lineEndY = topY + (count - 1) * spacing;
  const containerH = lineEndY + 128;

  const drawProgress = interpolate(
    frame,
    [12, Math.round(durationInFrames * 0.7)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    }
  );
  const packetY = topY + (lineEndY - topY) * drawProgress;
  const stepInterval = Math.floor((durationInFrames * 0.64) / count);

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
        {subtitle ? (
          <div
            style={{
              marginTop: 14,
              fontFamily: BRAND.fonts.headline,
              fontSize: 31,
              color: BRAND.colors.textMuted,
            }}
          >
            {subtitle}
          </div>
        ) : null}
      </div>

      <div
        style={{
          position: "absolute",
          left: BRAND.safeArea.x,
          right: BRAND.safeArea.x,
          top: 430,
          height: containerH,
          borderRadius: 36,
          backgroundColor: BRAND.colors.surface,
          border: `1.5px solid ${BRAND.colors.border}`,
          overflow: "hidden",
        }}
      >
        <svg
          width="920"
          height={containerH}
          viewBox={`0 0 920 ${containerH}`}
          style={{ position: "absolute", inset: 0 }}
        >
          <defs>
            <linearGradient
              id="engine-pipe-grad"
              gradientUnits="userSpaceOnUse"
              x1="96"
              y1={topY + 42}
              x2="96"
              y2={lineEndY + 42}
            >
              <stop offset="0%" stopColor={BRAND.colors.primary} />
              <stop offset="50%" stopColor={BRAND.colors.secondary} />
              <stop offset="100%" stopColor={BRAND.colors.success} />
            </linearGradient>
          </defs>
          <line
            x1="96"
            y1={topY + 42}
            x2="96"
            y2={lineEndY + 42}
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="6"
            strokeDasharray="10 10"
          />
          <line
            x1="96"
            y1={topY + 42}
            x2="96"
            y2={lineEndY + 42}
            stroke="url(#engine-pipe-grad)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={lineEndY - topY}
            strokeDashoffset={(lineEndY - topY) * (1 - drawProgress)}
          />
          {drawProgress > 0.02 && drawProgress < 0.99 ? (
            <g>
              <circle cx="96" cy={packetY + 42} r="20" fill="#22D3EE35" />
              <circle cx="96" cy={packetY + 42} r="9" fill="#FFFFFF" />
            </g>
          ) : null}
        </svg>

        {steps.map((step, i) => {
          const activateAt = 10 + i * stepInterval;
          const local = frame - activateAt;
          const active = local >= 0;
          const c = resolveAccent(step.accent);
          const y = topY + i * spacing;

          return (
            <React.Fragment key={step.title}>
              <div
                style={{
                  position: "absolute",
                  left: 80,
                  top: y + 26,
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  backgroundColor: active ? c : "#0F172A",
                  border: `4px solid ${active ? "#FFFFFF" : BRAND.colors.border}`,
                  boxShadow: active ? `0 0 22px ${c}` : "none",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: 146,
                  right: 36,
                  top: y - 10,
                  height: 112,
                  padding: "0 28px",
                  borderRadius: 24,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  backgroundColor: active
                    ? BRAND.colors.surfaceStrong
                    : "rgba(12, 16, 28, 0.6)",
                  border: `2px solid ${active ? c : BRAND.colors.border}`,
                  boxShadow: active ? `0 0 34px ${c}22` : "none",
                  translate: interpolate(local, [0, 16], ["24px 0px", "0px 0px"], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                    easing: Easing.spring({ damping: 18 }),
                  }),
                  opacity: interpolate(local, [-10, 6], [0.25, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: BRAND.fonts.mono,
                      fontSize: 25,
                      fontWeight: 800,
                      color: active ? c : BRAND.colors.textDim,
                    }}
                  >
                    {step.title}
                  </div>
                  <div
                    style={{
                      marginTop: 4,
                      fontFamily: BRAND.fonts.headline,
                      fontSize: 23,
                      color: active ? BRAND.colors.text : BRAND.colors.textDim,
                    }}
                  >
                    {step.subtitle}
                  </div>
                </div>
                <div
                  style={{
                    fontFamily: BRAND.fonts.mono,
                    fontSize: 17,
                    fontWeight: 800,
                    padding: "8px 14px",
                    borderRadius: 999,
                    color: active ? "#06080F" : BRAND.colors.textDim,
                    backgroundColor: active ? c : "rgba(255,255,255,0.06)",
                  }}
                >
                  {active ? step.badge : "..."}
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </>
  );
};
