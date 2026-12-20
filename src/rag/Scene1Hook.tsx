import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { HudPill } from "../components/HudPill";
import { COLORS, inter, mono, SAFE } from "../theme";

export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();

  const questionText = "What's our 2026 refund policy?";
  const typedCount = Math.floor(
    interpolate(frame, [16, 70], [0, questionText.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const shownQuestion = questionText.slice(0, typedCount);

  const stamped = frame >= 145;
  const strikeWidth = interpolate(frame, [152, 180], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  return (
    <AbsoluteFill>
      <Backdrop accent={stamped ? COLORS.rose : COLORS.amber} secondary={COLORS.indigo} />
      <HudPill
        tier="01 / 06"
        label="THE PROBLEM"
        accent={stamped ? COLORS.rose : COLORS.amber}
        rightLabel="0:00 – 0:11"
      />

      {/* Big editorial hook headline */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 230,
          opacity: interpolate(frame, [0, 16], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [0, 22], ["0px 30px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 200 }),
          }),
        }}
      >
        <div
          style={{
            fontFamily: inter.fontFamily,
            fontSize: 92,
            fontWeight: 900,
            letterSpacing: "-0.04em",
            lineHeight: 0.96,
            color: COLORS.text,
          }}
        >
          Why do smart LLMs
          <br />
          <span style={{ color: stamped ? COLORS.rose : COLORS.amber }}>
            make things up?
          </span>
        </div>
      </div>

      {/* Simulated User Chat Prompt */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 525,
          padding: "30px 36px",
          borderRadius: 28,
          backgroundColor: "rgba(30, 41, 59, 0.85)",
          border: `1.5px solid ${COLORS.borderBright}`,
          opacity: interpolate(frame, [10, 22], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [10, 24], ["0px 30px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 18 }),
          }),
        }}
      >
        <div
          style={{
            fontFamily: mono.fontFamily,
            fontSize: 19,
            fontWeight: 700,
            color: COLORS.cyan,
            letterSpacing: "0.08em",
            marginBottom: 12,
          }}
        >
          USER QUESTION
        </div>
        <div
          style={{
            fontFamily: inter.fontFamily,
            fontSize: 40,
            fontWeight: 700,
            color: COLORS.text,
            minHeight: 54,
          }}
        >
          {shownQuestion}
          {frame < 84 && Math.floor(frame / 7) % 2 === 0 ? (
            <span
              style={{
                display: "inline-block",
                width: 6,
                height: 38,
                backgroundColor: COLORS.cyan,
                verticalAlign: "middle",
                marginLeft: 6,
              }}
            />
          ) : null}
        </div>
      </div>

      {/* Standard LLM Wrong Answer Card */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 755,
          padding: "36px 38px",
          borderRadius: 32,
          backgroundColor: COLORS.card,
          border: `2px solid ${stamped ? COLORS.rose : COLORS.border}`,
          boxShadow: stamped ? `0 0 60px ${COLORS.rose}28` : "none",
          opacity: interpolate(frame, [84, 100], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [84, 104], ["0px 34px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 200 }),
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
              fontWeight: 700,
              color: stamped ? COLORS.rose : COLORS.textMuted,
              letterSpacing: "0.08em",
            }}
          >
            BASE LLM (NO PRIVATE DATA)
          </span>
          <span
            style={{
              fontFamily: mono.fontFamily,
              fontSize: 18,
              color: COLORS.textDim,
            }}
          >
            CONFIDENCE: 98%
          </span>
        </div>

        <div
          style={{
            position: "relative",
            fontFamily: inter.fontFamily,
            fontSize: 39,
            fontWeight: 600,
            lineHeight: 1.38,
            color: stamped ? COLORS.textMuted : COLORS.text,
          }}
        >
          "All orders get a 90-day refund with free return shipping — no receipt needed!"
          {/* Crimson strike-through */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: "52%",
              height: 7,
              width: `${strikeWidth}%`,
              borderRadius: 99,
              backgroundColor: COLORS.rose,
              boxShadow: `0 0 18px ${COLORS.rose}`,
            }}
          />
        </div>

        {/* Slammed HALLUCINATION stamp */}
        {stamped ? (
          <div
            style={{
              position: "absolute",
              right: 22,
              top: -44,
              padding: "12px 26px",
              borderRadius: 14,
              border: `4px solid ${COLORS.rose}`,
              backgroundColor: "rgba(18, 6, 12, 0.94)",
              fontFamily: mono.fontFamily,
              fontSize: 26,
              fontWeight: 900,
              letterSpacing: "0.1em",
              color: COLORS.rose,
              rotate: "-7deg",
              scale: interpolate(frame, [145, 155], [1.9, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.spring({ damping: 14, stiffness: 200 }),
                output: "perceptual-scale",
              }),
              boxShadow: `0 0 36px ${COLORS.rose}55`,
            }}
          >
            HALLUCINATION
          </div>
        ) : null}
      </div>

      {/* Why it happens - 2 crisp pill blockers */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 1090,
          display: "flex",
          gap: 20,
          opacity: interpolate(frame, [178, 198], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [178, 200], ["0px 30px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 200 }),
          }),
        }}
      >
        {[
          { title: "STALE CUTOFF", sub: "Frozen training date" },
          { title: "BLIND TO DOCS", sub: "Can't read your PDFs" },
        ].map((item) => (
          <div
            key={item.title}
            style={{
              flex: 1,
              padding: "28px 28px",
              borderRadius: 24,
              backgroundColor: "rgba(251, 113, 133, 0.1)",
              border: `1.5px solid ${COLORS.rose}66`,
            }}
          >
            <div
              style={{
                fontFamily: mono.fontFamily,
                fontSize: 23,
                fontWeight: 800,
                color: COLORS.rose,
              }}
            >
              ✕ {item.title}
            </div>
            <div
              style={{
                marginTop: 8,
                fontFamily: inter.fontFamily,
                fontSize: 26,
                color: COLORS.textMuted,
              }}
            >
              {item.sub}
            </div>
          </div>
        ))}
      </div>

      {/* Bridge teaser to RAG */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 1310,
          padding: "42px 44px",
          borderRadius: 34,
          background: `linear-gradient(135deg, rgba(34,211,238,0.14), rgba(129,140,248,0.14))`,
          border: `1.5px solid ${COLORS.cyan}66`,
          textAlign: "center",
          opacity: interpolate(frame, [230, 250], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          scale: interpolate(frame, [230, 252], [0.92, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 16 }),
            output: "perceptual-scale",
          }),
        }}
      >
        <div
          style={{
            fontFamily: mono.fontFamily,
            fontSize: 20,
            letterSpacing: "0.1em",
            color: COLORS.cyan,
            marginBottom: 14,
          }}
        >
          THE FIX
        </div>
        <div
          style={{
            fontFamily: inter.fontFamily,
            fontSize: 52,
            fontWeight: 900,
            lineHeight: 1.12,
            color: COLORS.text,
          }}
        >
          Give the AI an{" "}
          <span style={{ color: COLORS.emerald }}>open book.</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
