import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { HudPill } from "../components/HudPill";
import { COLORS, inter, mono, SAFE } from "../theme";

const PILLARS = [
  {
    letter: "R",
    word: "RETRIEVAL",
    desc: "Search your trusted docs & databases for relevant facts.",
    color: COLORS.cyan,
    delay: 36,
  },
  {
    letter: "A",
    word: "AUGMENTED",
    desc: "Attach those exact facts straight into the LLM prompt.",
    color: COLORS.indigo,
    delay: 80,
  },
  {
    letter: "G",
    word: "GENERATION",
    desc: "Write an accurate answer grounded in verified sources.",
    color: COLORS.emerald,
    delay: 124,
  },
];

export const Scene2Concept: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill>
      <Backdrop accent={COLORS.cyan} secondary={COLORS.emerald} />
      <HudPill
        tier="02 / 06"
        label="CORE CONCEPT"
        accent={COLORS.cyan}
        rightLabel="0:11 – 0:23"
      />

      {/* Giant R A G header */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 225,
          textAlign: "center",
          opacity: interpolate(frame, [0, 18], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <div
          style={{
            fontFamily: mono.fontFamily,
            fontSize: 22,
            letterSpacing: "0.14em",
            color: COLORS.textMuted,
            marginBottom: 14,
          }}
        >
          INTRODUCING
        </div>
        <div
          style={{
            fontFamily: inter.fontFamily,
            fontSize: 156,
            fontWeight: 900,
            letterSpacing: "0.08em",
            lineHeight: 0.95,
          }}
        >
          <span style={{ color: COLORS.cyan }}>R</span>
          <span style={{ color: COLORS.textDim, margin: "0 18px" }}>·</span>
          <span style={{ color: COLORS.indigo }}>A</span>
          <span style={{ color: COLORS.textDim, margin: "0 18px" }}>·</span>
          <span style={{ color: COLORS.emerald }}>G</span>
        </div>
      </div>

      {/* 3 Expanding Pillar Cards */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 490,
          display: "flex",
          flexDirection: "column",
          gap: 28,
        }}
      >
        {PILLARS.map((p) => {
          const local = frame - p.delay;
          return (
            <div
              key={p.word}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 32,
                padding: "32px 36px",
                borderRadius: 32,
                backgroundColor: COLORS.card,
                border: `2px solid ${local >= 0 ? p.color : COLORS.border}`,
                boxShadow: local >= 0 ? `0 18px 60px ${p.color}22` : "none",
                opacity: interpolate(local, [0, 18], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
                translate: interpolate(local, [0, 22], ["-70px 0px", "0px 0px"], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.spring({ damping: 16, stiffness: 140 }),
                }),
              }}
            >
              <div
                style={{
                  width: 112,
                  height: 112,
                  flexShrink: 0,
                  borderRadius: 28,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: `${p.color}22`,
                  border: `2px solid ${p.color}`,
                  fontFamily: inter.fontFamily,
                  fontSize: 64,
                  fontWeight: 900,
                  color: p.color,
                }}
              >
                {p.letter}
              </div>
              <div>
                <div
                  style={{
                    fontFamily: mono.fontFamily,
                    fontSize: 30,
                    fontWeight: 800,
                    color: p.color,
                    letterSpacing: "0.06em",
                  }}
                >
                  {p.word}
                </div>
                <div
                  style={{
                    marginTop: 10,
                    fontFamily: inter.fontFamily,
                    fontSize: 32,
                    lineHeight: 1.32,
                    color: COLORS.text,
                  }}
                >
                  {p.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Closed-Book vs Open-Book Analogy */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 1165,
          display: "flex",
          gap: 24,
          opacity: interpolate(frame, [205, 228], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [205, 232], ["0px 46px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 200 }),
          }),
        }}
      >
        <div
          style={{
            flex: 1,
            padding: "36px 32px",
            borderRadius: 30,
            backgroundColor: "rgba(251,113,133,0.08)",
            border: `1.5px solid ${COLORS.rose}55`,
          }}
        >
          <div
            style={{
              fontFamily: mono.fontFamily,
              fontSize: 21,
              fontWeight: 700,
              color: COLORS.rose,
              marginBottom: 16,
            }}
          >
            STANDARD LLM
          </div>
          <div
            style={{
              fontFamily: inter.fontFamily,
              fontSize: 40,
              fontWeight: 900,
              color: COLORS.text,
              lineHeight: 1.15,
            }}
          >
            Closed-Book
            <br />
            Exam
          </div>
          <div
            style={{
              marginTop: 16,
              fontFamily: inter.fontFamily,
              fontSize: 26,
              color: COLORS.textMuted,
              lineHeight: 1.4,
            }}
          >
            Relies only on frozen memory. Guesses when unsure.
          </div>
        </div>

        <div
          style={{
            flex: 1,
            padding: "36px 32px",
            borderRadius: 30,
            backgroundColor: "rgba(52,211,153,0.1)",
            border: `2px solid ${COLORS.emerald}`,
            boxShadow: `0 0 46px ${COLORS.emerald}22`,
          }}
        >
          <div
            style={{
              fontFamily: mono.fontFamily,
              fontSize: 21,
              fontWeight: 700,
              color: COLORS.emerald,
              marginBottom: 16,
            }}
          >
            WITH RAG
          </div>
          <div
            style={{
              fontFamily: inter.fontFamily,
              fontSize: 40,
              fontWeight: 900,
              color: COLORS.text,
              lineHeight: 1.15,
            }}
          >
            Open-Book
            <br />
            Exam
          </div>
          <div
            style={{
              marginTop: 16,
              fontFamily: inter.fontFamily,
              fontSize: 26,
              color: COLORS.textMuted,
              lineHeight: 1.4,
            }}
          >
            Looks up the exact page first, then answers with proof.
          </div>
        </div>
      </div>

      {/* Bottom punchline */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 1585,
          textAlign: "center",
          fontFamily: mono.fontFamily,
          fontSize: 26,
          fontWeight: 700,
          color: COLORS.cyan,
          opacity: interpolate(frame, [280, 302], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        NO RETRAINING · ALWAYS UP TO DATE →
      </div>
    </AbsoluteFill>
  );
};
