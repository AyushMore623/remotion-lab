import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { HudPill } from "../components/HudPill";
import { COLORS, inter, mono, SAFE } from "../theme";

const QUERY = { x: 255, y: 185 };

const CANDIDATES = [
  {
    id: "policy_p4",
    label: "policy_2026.pdf · p.4",
    snippet: "Full refund within 30 days with receipt",
    x: 185,
    y: 138,
    score: "0.94",
    match: true,
    lockAt: 140,
  },
  {
    id: "shipping_p2",
    label: "returns_faq.md · §2",
    snippet: "Standard return window starts at delivery",
    x: 350,
    y: 122,
    score: "0.89",
    match: true,
    lockAt: 185,
  },
  {
    id: "receipt_p7",
    label: "support_wiki · #12",
    snippet: "Digital invoices qualify as proof",
    x: 220,
    y: 268,
    score: "0.86",
    match: true,
    lockAt: 230,
  },
  {
    id: "hr_leave",
    label: "hr_handbook.pdf",
    snippet: "Parental leave policy",
    x: 680,
    y: 140,
    score: "0.21",
    match: false,
    lockAt: 999,
  },
  {
    id: "office_wifi",
    label: "it_onboarding.md",
    snippet: "Guest Wi-Fi password",
    x: 640,
    y: 350,
    score: "0.14",
    match: false,
    lockAt: 999,
  },
];

export const Scene4Retrieval: React.FC = () => {
  const frame = useCurrentFrame();

  // Radar ring expanding out from the query vector
  const radarCycle = ((frame - 70) % 75) / 75;
  const radarActive = frame >= 70 && frame < 340;
  const radarRadius = radarActive ? radarCycle * 210 : 0;
  const radarOpacity = radarActive ? (1 - radarCycle) * 0.75 : 0;

  return (
    <AbsoluteFill>
      <Backdrop accent={COLORS.amber} secondary={COLORS.cyan} />
      <HudPill
        tier="04 / 06"
        label="PHASE 2 · RETRIEVAL"
        accent={COLORS.amber}
        rightLabel="0:38 – 0:53"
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
          Search by{" "}
          <span style={{ color: COLORS.amber }}>Meaning</span>
        </div>
        <div
          style={{
            marginTop: 12,
            fontFamily: inter.fontFamily,
            fontSize: 31,
            color: COLORS.textMuted,
          }}
        >
          Not keyword matching — nearest neighbors in vector space.
        </div>
      </div>

      {/* Query pill entering */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 405,
          padding: "22px 30px",
          borderRadius: 24,
          backgroundColor: "rgba(251,191,36,0.12)",
          border: `1.5px solid ${COLORS.amber}88`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          opacity: interpolate(frame, [6, 22], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [6, 24], ["0px 24px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 200 }),
          }),
        }}
      >
        <span
          style={{
            fontFamily: inter.fontFamily,
            fontSize: 30,
            fontWeight: 700,
            color: COLORS.text,
          }}
        >
          "What's our 2026 refund policy?"
        </span>
        <span
          style={{
            fontFamily: mono.fontFamily,
            fontSize: 18,
            fontWeight: 800,
            color: COLORS.amber,
            padding: "8px 14px",
            borderRadius: 999,
            backgroundColor: "rgba(6,8,15,0.65)",
          }}
        >
          EMBEDDED →
        </span>
      </div>

      {/* Interactive Cosine Similarity Radar Map */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 525,
          padding: "26px 32px",
          borderRadius: 32,
          backgroundColor: COLORS.card,
          border: `1.5px solid ${COLORS.border}`,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: mono.fontFamily,
            fontSize: 20,
            fontWeight: 700,
            marginBottom: 14,
          }}
        >
          <span style={{ color: COLORS.cyan }}>COSINE SIMILARITY SEARCH</span>
          <span style={{ color: COLORS.amber }}>TOP-K = 3</span>
        </div>

        <svg
          width="856"
          height="455"
          viewBox="0 0 856 455"
          style={{
            display: "block",
            borderRadius: 22,
            backgroundColor: "#060A14",
          }}
        >
          {/* Grid */}
          {[90, 180, 270, 360].map((y) => (
            <line
              key={`h-${y}`}
              x1="0"
              y1={y}
              x2="856"
              y2={y}
              stroke="rgba(148,163,184,0.1)"
            />
          ))}
          {[170, 340, 510, 680].map((x) => (
            <line
              key={`v-${x}`}
              x1={x}
              y1="0"
              x2={x}
              y2="455"
              stroke="rgba(148,163,184,0.1)"
            />
          ))}

          {/* Expanding similarity radar wave */}
          {radarActive ? (
            <circle
              cx={QUERY.x}
              cy={QUERY.y}
              r={radarRadius}
              fill="none"
              stroke={COLORS.amber}
              strokeWidth="3.5"
              opacity={radarOpacity}
            />
          ) : null}

          {/* Static soft match zone circle */}
          {frame >= 110 ? (
            <circle
              cx={QUERY.x}
              cy={QUERY.y}
              r="142"
              fill={`${COLORS.cyan}0E`}
              stroke={`${COLORS.cyan}45`}
              strokeDasharray="8 8"
            />
          ) : null}

          {/* Connection lines to locked Top-3 matches */}
          {CANDIDATES.filter((c) => c.match).map((c) => {
            const p = interpolate(frame, [c.lockAt - 12, c.lockAt + 8], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            if (p <= 0) return null;
            return (
              <line
                key={`ln-${c.id}`}
                x1={QUERY.x}
                y1={QUERY.y}
                x2={QUERY.x + (c.x - QUERY.x) * p}
                y2={QUERY.y + (c.y - QUERY.y) * p}
                stroke={COLORS.emerald}
                strokeWidth="3.5"
                strokeDasharray="6 4"
              />
            );
          })}

          {/* Candidate document nodes */}
          {CANDIDATES.map((c) => {
            const locked = c.match && frame >= c.lockAt;
            const dimmed = !c.match && frame >= 160;
            const nodeColor = locked
              ? COLORS.emerald
              : c.match
                ? COLORS.cyan
                : COLORS.textDim;

            return (
              <g key={c.id} opacity={dimmed ? 0.32 : 1}>
                {locked ? (
                  <circle cx={c.x} cy={c.y} r="24" fill={`${COLORS.emerald}30`} />
                ) : null}
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={locked ? 13 : 10}
                  fill={nodeColor}
                />
                <text
                  x={c.x}
                  y={c.id === "shipping_p2" ? c.y - 24 : c.y + 34}
                  textAnchor="middle"
                  fill={locked ? COLORS.text : COLORS.textMuted}
                  fontFamily={mono.fontFamily}
                  fontSize="16"
                  fontWeight={locked ? "800" : "500"}
                >
                  {c.score}
                </text>
                {!c.match ? (
                  <text
                    x={c.x}
                    y={c.y - 20}
                    textAnchor="middle"
                    fill={COLORS.textDim}
                    fontFamily={mono.fontFamily}
                    fontSize="15"
                  >
                    {c.label}
                  </text>
                ) : null}
              </g>
            );
          })}

          {/* Query node */}
          {frame >= 40 ? (
            <g>
              <circle cx={QUERY.x} cy={QUERY.y} r="26" fill={`${COLORS.amber}2E`} />
              <circle cx={QUERY.x} cy={QUERY.y} r="14" fill={COLORS.amber} stroke="#FFFFFF" strokeWidth="3" />
              <text
                x={QUERY.x}
                y={QUERY.y - 32}
                textAnchor="middle"
                fill={COLORS.amber}
                fontFamily={mono.fontFamily}
                fontSize="17"
                fontWeight="900"
              >
                QUERY
              </text>
            </g>
          ) : null}
        </svg>
      </div>

      {/* Retrieved Top-3 Ranked Cards */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 1090,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <div
          style={{
            fontFamily: mono.fontFamily,
            fontSize: 21,
            fontWeight: 700,
            color: COLORS.emerald,
            letterSpacing: "0.08em",
            opacity: interpolate(frame, [130, 145], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          ✓ RETRIEVED TOP-3 CHUNKS
        </div>

        {CANDIDATES.filter((c) => c.match).map((c, idx) => {
          const local = frame - c.lockAt;
          return (
            <div
              key={`card-${c.id}`}
              style={{
                padding: "24px 30px",
                borderRadius: 24,
                backgroundColor: COLORS.card,
                border: `1.5px solid ${COLORS.emerald}88`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 20,
                opacity: interpolate(local, [0, 14], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
                translate: interpolate(local, [0, 18], ["60px 0px", "0px 0px"], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: Easing.spring({ damping: 16 }),
                }),
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: mono.fontFamily,
                    fontSize: 18,
                    color: COLORS.cyan,
                    fontWeight: 700,
                  }}
                >
                  #{idx + 1} · {c.label}
                </div>
                <div
                  style={{
                    marginTop: 6,
                    fontFamily: inter.fontFamily,
                    fontSize: 27,
                    fontWeight: 600,
                    color: COLORS.text,
                  }}
                >
                  {c.snippet}
                </div>
              </div>
              <div
                style={{
                  fontFamily: mono.fontFamily,
                  fontSize: 26,
                  fontWeight: 900,
                  color: COLORS.emerald,
                  padding: "10px 18px",
                  borderRadius: 14,
                  backgroundColor: "rgba(52,211,153,0.14)",
                }}
              >
                {c.score}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
