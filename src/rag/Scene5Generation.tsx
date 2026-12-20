import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { HudPill } from "../components/HudPill";
import { COLORS, inter, mono, SAFE } from "../theme";

const FINAL_ANSWER =
  "You have 30 days for a full refund with a valid receipt or digital invoice.";

export const Scene5Generation: React.FC = () => {
  const frame = useCurrentFrame();

  const answerChars = Math.floor(
    interpolate(frame, [205, 315], [0, FINAL_ANSWER.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const shownAnswer = FINAL_ANSWER.slice(0, answerChars);
  const verified = frame >= 320;

  return (
    <AbsoluteFill>
      <Backdrop accent={COLORS.emerald} secondary={COLORS.indigo} />
      <HudPill
        tier="05 / 06"
        label="PHASE 3 · AUGMENT & GENERATE"
        accent={COLORS.emerald}
        rightLabel="0:53 – 1:08"
      />

      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 215,
        }}
      >
        <div
          style={{
            fontFamily: inter.fontFamily,
            fontSize: 76,
            fontWeight: 900,
            letterSpacing: "-0.04em",
            lineHeight: 1.0,
            color: COLORS.text,
          }}
        >
          Context Meets{" "}
          <span style={{ color: COLORS.emerald }}>LLM</span>
        </div>
        <div
          style={{
            marginTop: 12,
            fontFamily: inter.fontFamily,
            fontSize: 31,
            color: COLORS.textMuted,
          }}
        >
          Facts are injected directly before generating one word.
        </div>
      </div>

      {/* Augmented Prompt Assembly Container */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 415,
          padding: "28px 32px",
          borderRadius: 32,
          backgroundColor: COLORS.card,
          border: `2px solid ${frame >= 140 ? COLORS.indigo : COLORS.border}`,
          boxShadow: frame >= 140 ? `0 0 50px ${COLORS.indigo}24` : "none",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: mono.fontFamily,
            fontSize: 19,
            fontWeight: 700,
            color: COLORS.indigo,
            marginBottom: 20,
          }}
        >
          <span>AUGMENTED PROMPT (CONTEXT WINDOW)</span>
          <span style={{ color: COLORS.textDim }}>SYSTEM + FACTS + Q</span>
        </div>

        {/* Retrieved Context Block */}
        <div
          style={{
            padding: "22px 26px",
            borderRadius: 20,
            backgroundColor: "rgba(34,211,238,0.1)",
            border: `1.5px solid ${COLORS.cyan}77`,
            marginBottom: 18,
            translate: interpolate(frame, [16, 48], ["-80px 0px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.spring({ damping: 16 }),
            }),
            opacity: interpolate(frame, [16, 32], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <div
            style={{
              fontFamily: mono.fontFamily,
              fontSize: 17,
              fontWeight: 800,
              color: COLORS.cyan,
              marginBottom: 8,
            }}
          >
            [RETRIEVED CONTEXT · TOP-3]
          </div>
          <div
            style={{
              fontFamily: inter.fontFamily,
              fontSize: 25,
              lineHeight: 1.38,
              color: COLORS.text,
            }}
          >
            • policy_2026.pdf (p.4): Full refund within 30 days with receipt.
            <br />• support_wiki (#12): Digital invoices qualify as proof.
          </div>
        </div>

        {/* User Question Block */}
        <div
          style={{
            padding: "22px 26px",
            borderRadius: 20,
            backgroundColor: "rgba(251,191,36,0.1)",
            border: `1.5px solid ${COLORS.amber}77`,
            translate: interpolate(frame, [62, 92], ["80px 0px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.spring({ damping: 16 }),
            }),
            opacity: interpolate(frame, [62, 78], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <div
            style={{
              fontFamily: mono.fontFamily,
              fontSize: 17,
              fontWeight: 800,
              color: COLORS.amber,
              marginBottom: 8,
            }}
          >
            [USER QUESTION]
          </div>
          <div
            style={{
              fontFamily: inter.fontFamily,
              fontSize: 28,
              fontWeight: 700,
              color: COLORS.text,
            }}
          >
            What's our 2026 refund policy?
          </div>
        </div>
      </div>

      {/* Glowing LLM Engine Pill */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x + 190,
          right: SAFE.x + 190,
          top: 905,
          padding: "22px 30px",
          borderRadius: 999,
          background:
            frame >= 165
              ? `linear-gradient(135deg, ${COLORS.cyan}, ${COLORS.indigo}, ${COLORS.emerald})`
              : "rgba(30,41,59,0.8)",
          color: frame >= 165 ? "#06080F" : COLORS.textMuted,
          fontFamily: mono.fontFamily,
          fontSize: 26,
          fontWeight: 900,
          textAlign: "center",
          letterSpacing: "0.08em",
          scale: interpolate(frame, [160, 175, 190], [0.95, 1.06, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            output: "perceptual-scale",
          }),
          boxShadow:
            frame >= 165 ? `0 0 54px ${COLORS.emerald}55` : "none",
        }}
      >
        {verified ? "✓ VERIFIED RESPONSE" : "✦ LLM GENERATING..."}
      </div>

      {/* Vertical energy connector */}
      <svg
        width="10"
        height="140"
        viewBox="0 0 10 140"
        style={{ position: "absolute", left: 535, top: 822 }}
      >
        <line
          x1="5"
          y1="0"
          x2="5"
          y2={interpolate(frame, [130, 165], [0, 84], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
          stroke={COLORS.cyan}
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>
      <svg
        width="10"
        height="90"
        viewBox="0 0 10 90"
        style={{ position: "absolute", left: 535, top: 988 }}
      >
        <line
          x1="5"
          y1="0"
          x2="5"
          y2={interpolate(frame, [182, 206], [0, 78], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
          stroke={COLORS.emerald}
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>

      {/* Final Grounded Answer Card */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 1068,
          padding: "38px 40px",
          borderRadius: 34,
          backgroundColor: "rgba(10, 22, 22, 0.92)",
          border: `2px solid ${verified ? COLORS.emerald : COLORS.borderBright}`,
          boxShadow: verified ? `0 0 70px ${COLORS.emerald}28` : "none",
          opacity: interpolate(frame, [195, 212], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 18,
          }}
        >
          <span
            style={{
              fontFamily: mono.fontFamily,
              fontSize: 20,
              fontWeight: 800,
              color: COLORS.emerald,
              letterSpacing: "0.08em",
            }}
          >
            {verified ? "✓ GROUNDED ANSWER" : "STREAMING RESPONSE..."}
          </span>
          <span
            style={{
              fontFamily: mono.fontFamily,
              fontSize: 18,
              color: COLORS.textMuted,
            }}
          >
            HALLUCINATION: 0
          </span>
        </div>

        <div
          style={{
            fontFamily: inter.fontFamily,
            fontSize: 42,
            fontWeight: 800,
            lineHeight: 1.32,
            color: COLORS.text,
            minHeight: 118,
          }}
        >
          "{shownAnswer}"
          {frame >= 205 && frame < 322 && Math.floor(frame / 6) % 2 === 0 ? (
            <span
              style={{
                display: "inline-block",
                width: 8,
                height: 36,
                backgroundColor: COLORS.emerald,
                verticalAlign: "middle",
                marginLeft: 6,
              }}
            />
          ) : null}
        </div>

        {/* Source citation pills */}
        {verified ? (
          <div
            style={{
              marginTop: 28,
              display: "flex",
              flexWrap: "wrap",
              gap: 14,
              opacity: interpolate(frame, [320, 336], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              translate: interpolate(frame, [320, 340], ["0px 18px", "0px 0px"], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.spring({ damping: 16 }),
              }),
            }}
          >
            <div
              style={{
                padding: "12px 20px",
                borderRadius: 999,
                backgroundColor: "rgba(34,211,238,0.16)",
                border: `1px solid ${COLORS.cyan}88`,
                fontFamily: mono.fontFamily,
                fontSize: 20,
                fontWeight: 700,
                color: COLORS.cyan,
              }}
            >
              [1] policy_2026.pdf · p.4
            </div>
            <div
              style={{
                padding: "12px 20px",
                borderRadius: 999,
                backgroundColor: "rgba(52,211,153,0.16)",
                border: `1px solid ${COLORS.emerald}88`,
                fontFamily: mono.fontFamily,
                fontSize: 20,
                fontWeight: 700,
                color: COLORS.emerald,
              }}
            >
              [2] support_wiki · #12
            </div>
          </div>
        ) : null}
      </div>

      {/* Bottom tagline */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 1525,
          textAlign: "center",
          fontFamily: inter.fontFamily,
          fontSize: 36,
          fontWeight: 700,
          color: COLORS.text,
          opacity: interpolate(frame, [355, 378], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        Verifiable facts.{" "}
        <span style={{ color: COLORS.emerald }}>Instant trust.</span>
      </div>
    </AbsoluteFill>
  );
};
