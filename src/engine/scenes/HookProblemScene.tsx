import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, resolveAccent } from "../brand";
import type { z } from "zod";
import type { HookProblemSceneSchema } from "../schema";

type Props = z.infer<typeof HookProblemSceneSchema>;

export const HookProblemScene: React.FC<Props> = ({
  headlineLine1,
  headlineAccent,
  promptLabel,
  promptText,
  badAnswerLabel,
  badAnswerText,
  stampText,
  blockers,
  bridgeText,
  accent,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const accentColor = resolveAccent(accent);
  const stampAt = Math.round(durationInFrames * 0.44);
  const blockerAt = Math.round(durationInFrames * 0.56);
  const bridgeAt = Math.round(durationInFrames * 0.72);
  const stamped = frame >= stampAt;

  const typedLen = Math.floor(
    interpolate(frame, [10, Math.round(durationInFrames * 0.24)], [0, promptText.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const strikePct = interpolate(frame, [stampAt + 4, stampAt + 24], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  return (
    <>
      {/* Editorial Hook Headline */}
      <div
        style={{
          position: "absolute",
          left: BRAND.safeArea.x,
          right: BRAND.safeArea.x,
          top: 205,
          opacity: interpolate(frame, [0, 14], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [0, 20], ["0px 28px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 200 }),
          }),
        }}
      >
        <div
          style={{
            fontFamily: BRAND.fonts.headline,
            fontSize: 80,
            fontWeight: 900,
            letterSpacing: "-0.04em",
            lineHeight: 0.98,
            color: BRAND.colors.text,
          }}
        >
          {headlineLine1}
          <br />
          <span style={{ color: stamped ? BRAND.colors.danger : accentColor }}>
            {headlineAccent}
          </span>
        </div>
      </div>

      {/* Prompt Bubble */}
      <div
        style={{
          position: "absolute",
          left: BRAND.safeArea.x,
          right: BRAND.safeArea.x,
          top: 465,
          padding: "28px 34px",
          borderRadius: 28,
          backgroundColor: "rgba(30, 41, 59, 0.85)",
          border: `1.5px solid ${BRAND.colors.borderBright}`,
          opacity: interpolate(frame, [6, 18], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <div
          style={{
            fontFamily: BRAND.fonts.mono,
            fontSize: 18,
            fontWeight: 700,
            color: BRAND.colors.primary,
            letterSpacing: "0.08em",
            marginBottom: 10,
          }}
        >
          {promptLabel}
        </div>
        <div
          style={{
            fontFamily: BRAND.fonts.headline,
            fontSize: 38,
            fontWeight: 700,
            color: BRAND.colors.text,
            minHeight: 50,
          }}
        >
          {promptText.slice(0, typedLen)}
        </div>
      </div>

      {/* Flawed Answer + Slammed Stamp */}
      <div
        style={{
          position: "absolute",
          left: BRAND.safeArea.x,
          right: BRAND.safeArea.x,
          top: 685,
          padding: "34px 36px",
          borderRadius: 30,
          backgroundColor: BRAND.colors.surface,
          border: `2px solid ${stamped ? BRAND.colors.danger : BRAND.colors.border}`,
          boxShadow: stamped ? `0 0 56px ${BRAND.colors.danger}26` : "none",
          opacity: interpolate(
            frame,
            [Math.round(durationInFrames * 0.25), Math.round(durationInFrames * 0.31)],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          ),
        }}
      >
        <div
          style={{
            fontFamily: BRAND.fonts.mono,
            fontSize: 19,
            fontWeight: 700,
            color: stamped ? BRAND.colors.danger : BRAND.colors.textMuted,
            letterSpacing: "0.08em",
            marginBottom: 14,
          }}
        >
          {badAnswerLabel}
        </div>
        <div
          style={{
            position: "relative",
            fontFamily: BRAND.fonts.headline,
            fontSize: 36,
            fontWeight: 600,
            lineHeight: 1.36,
            color: stamped ? BRAND.colors.textMuted : BRAND.colors.text,
          }}
        >
          {badAnswerText}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: "52%",
              height: 6,
              width: `${strikePct}%`,
              borderRadius: 99,
              backgroundColor: BRAND.colors.danger,
              boxShadow: `0 0 18px ${BRAND.colors.danger}`,
            }}
          />
        </div>

        {stamped ? (
          <div
            style={{
              position: "absolute",
              right: 22,
              top: -40,
              padding: "10px 24px",
              borderRadius: 12,
              border: `3.5px solid ${BRAND.colors.danger}`,
              backgroundColor: "rgba(18, 6, 12, 0.95)",
              fontFamily: BRAND.fonts.mono,
              fontSize: 24,
              fontWeight: 900,
              letterSpacing: "0.1em",
              color: BRAND.colors.danger,
              rotate: "-6deg",
              scale: interpolate(frame, [stampAt, stampAt + 10], [1.8, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.spring({ damping: 14, stiffness: 210 }),
                output: "perceptual-scale",
              }),
            }}
          >
            {stampText}
          </div>
        ) : null}
      </div>

      {/* Blockers */}
      {blockers.length > 0 ? (
        <div
          style={{
            position: "absolute",
            left: BRAND.safeArea.x,
            right: BRAND.safeArea.x,
            top: 995,
            display: "flex",
            gap: 20,
            opacity: interpolate(frame, [blockerAt, blockerAt + 16], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            translate: interpolate(frame, [blockerAt, blockerAt + 18], ["0px 26px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.spring({ damping: 200 }),
            }),
          }}
        >
          {blockers.map((b) => (
            <div
              key={b.title}
              style={{
                flex: 1,
                padding: "24px 26px",
                borderRadius: 24,
                backgroundColor: "rgba(251, 113, 133, 0.1)",
                border: `1.5px solid ${BRAND.colors.danger}60`,
              }}
            >
              <div
                style={{
                  fontFamily: BRAND.fonts.mono,
                  fontSize: 21,
                  fontWeight: 800,
                  color: BRAND.colors.danger,
                }}
              >
                ✕ {b.title}
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontFamily: BRAND.fonts.headline,
                  fontSize: 25,
                  color: BRAND.colors.textMuted,
                }}
              >
                {b.subtitle}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {/* Bridge Teaser */}
      {bridgeText ? (
        <div
          style={{
            position: "absolute",
            left: BRAND.safeArea.x,
            right: BRAND.safeArea.x,
            top: 1210,
            padding: "36px 38px",
            borderRadius: 30,
            background:
              "linear-gradient(135deg, rgba(34,211,238,0.14), rgba(52,211,153,0.14))",
            border: `1.5px solid ${BRAND.colors.primary}66`,
            textAlign: "center",
            opacity: interpolate(frame, [bridgeAt, bridgeAt + 16], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            scale: interpolate(frame, [bridgeAt, bridgeAt + 18], [0.93, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.spring({ damping: 16 }),
              output: "perceptual-scale",
            }),
          }}
        >
          <div
            style={{
              fontFamily: BRAND.fonts.headline,
              fontSize: 44,
              fontWeight: 900,
              color: BRAND.colors.text,
              lineHeight: 1.18,
            }}
          >
            {bridgeText}
          </div>
        </div>
      ) : null}
    </>
  );
};
