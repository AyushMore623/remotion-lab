import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { HudPill } from "../components/HudPill";
import { COLORS, inter, mono, SAFE } from "../theme";

const VEC_POINTS = [
  { x: 140, y: 120, c: COLORS.cyan, cluster: "REFUNDS", at: 280 },
  { x: 185, y: 152, c: COLORS.cyan, cluster: "", at: 295 },
  { x: 225, y: 112, c: COLORS.cyan, cluster: "", at: 310 },
  { x: 610, y: 135, c: COLORS.indigo, cluster: "HR DOCS", at: 325 },
  { x: 655, y: 170, c: COLORS.indigo, cluster: "", at: 340 },
  { x: 430, y: 270, c: COLORS.amber, cluster: "IT / WIFI", at: 355 },
  { x: 482, y: 292, c: COLORS.amber, cluster: "", at: 370 },
];

export const Scene3Indexing: React.FC = () => {
  const frame = useCurrentFrame();

  const arrowDraw1 = interpolate(frame, [85, 115], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const arrowDraw2 = interpolate(frame, [190, 225], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const arrowDraw3 = interpolate(frame, [260, 290], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Animated chunk separation gap
  const chunkGap = interpolate(frame, [110, 165], [0, 16], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 14, stiffness: 120 }),
  });

  return (
    <AbsoluteFill>
      <Backdrop accent={COLORS.indigo} secondary={COLORS.cyan} />
      <HudPill
        tier="03 / 06"
        label="PHASE 1 · INDEXING"
        accent={COLORS.indigo}
        rightLabel="0:23 – 0:38"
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
          Turn Docs into{" "}
          <span style={{ color: COLORS.cyan }}>Math</span>
        </div>
        <div
          style={{
            marginTop: 12,
            fontFamily: inter.fontFamily,
            fontSize: 31,
            color: COLORS.textMuted,
          }}
        >
          Runs once offline whenever your knowledge base updates.
        </div>
      </div>

      {/* STEP 1: Private Docs */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 405,
          padding: "24px 30px",
          borderRadius: 26,
          backgroundColor: COLORS.card,
          border: `1.5px solid ${COLORS.border}`,
          opacity: interpolate(frame, [8, 26], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <div
          style={{
            fontFamily: mono.fontFamily,
            fontSize: 19,
            fontWeight: 700,
            color: COLORS.cyan,
            marginBottom: 16,
          }}
        >
          1. PRIVATE SOURCES
        </div>
        <div style={{ display: "flex", gap: 18 }}>
          {[
            { name: "policy_2026.pdf", tag: "PDF", c: COLORS.rose },
            { name: "Product Wiki", tag: "NOTION", c: COLORS.indigo },
            { name: "Help Center", tag: "SQL", c: COLORS.emerald },
          ].map((doc, idx) => (
            <div
              key={doc.name}
              style={{
                flex: 1,
                padding: "18px 20px",
                borderRadius: 18,
                backgroundColor: "rgba(255,255,255,0.04)",
                border: `1.5px solid ${doc.c}66`,
                translate: interpolate(
                  frame - idx * 10,
                  [14, 34],
                  ["0px 22px", "0px 0px"],
                  {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                    easing: Easing.spring({ damping: 16 }),
                  }
                ),
              }}
            >
              <div
                style={{
                  fontFamily: mono.fontFamily,
                  fontSize: 16,
                  fontWeight: 800,
                  color: doc.c,
                }}
              >
                {doc.tag}
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontFamily: inter.fontFamily,
                  fontSize: 22,
                  fontWeight: 700,
                  color: COLORS.text,
                }}
              >
                {doc.name}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Connector 1 */}
      <svg
        width="920"
        height="48"
        viewBox="0 0 920 48"
        style={{ position: "absolute", left: SAFE.x, top: 572 }}
      >
        <line
          x1="460"
          y1="0"
          x2="460"
          y2={48 * arrowDraw1}
          stroke={COLORS.cyan}
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>

      {/* STEP 2: Chunking */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 620,
          padding: "24px 30px",
          borderRadius: 26,
          backgroundColor: COLORS.card,
          border: `1.5px solid ${frame >= 105 ? COLORS.indigo : COLORS.border}`,
          opacity: interpolate(frame, [95, 112], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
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
            marginBottom: 16,
          }}
        >
          <span>2. CHUNKING (SLICE INTO PASSAGES)</span>
          <span style={{ color: COLORS.textDim }}>500 TOKENS / CHUNK</span>
        </div>
        <div style={{ display: "flex", gap: chunkGap }}>
          {[
            { id: "#01", text: "Returns accepted" },
            { id: "#02", text: "within 30 days" },
            { id: "#03", text: "with valid receipt" },
            { id: "#04", text: "Full card refund" },
          ].map((ch) => (
            <div
              key={ch.id}
              style={{
                flex: 1,
                padding: "18px 16px",
                borderRadius: 14,
                backgroundColor: "rgba(129, 140, 248, 0.14)",
                border: `1.5px solid ${COLORS.indigo}88`,
              }}
            >
              <div
                style={{
                  fontFamily: mono.fontFamily,
                  fontSize: 16,
                  fontWeight: 800,
                  color: COLORS.cyan,
                }}
              >
                CHUNK {ch.id}
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontFamily: inter.fontFamily,
                  fontSize: 20,
                  fontWeight: 600,
                  color: COLORS.text,
                }}
              >
                {ch.text}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Connector 2 */}
      <svg
        width="920"
        height="48"
        viewBox="0 0 920 48"
        style={{ position: "absolute", left: SAFE.x, top: 794 }}
      >
        <line
          x1="460"
          y1="0"
          x2="460"
          y2={48 * arrowDraw2}
          stroke={COLORS.emerald}
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>

      {/* STEP 3: Embeddings */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 842,
          padding: "24px 30px",
          borderRadius: 26,
          backgroundColor: COLORS.card,
          border: `1.5px solid ${frame >= 210 ? COLORS.emerald : COLORS.border}`,
          opacity: interpolate(frame, [200, 218], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: mono.fontFamily,
            fontSize: 19,
            fontWeight: 700,
            color: COLORS.emerald,
            marginBottom: 14,
          }}
        >
          <span>3. EMBEDDING MODEL</span>
          <span style={{ color: COLORS.textDim }}>MEANING → NUMBERS</span>
        </div>
        <div
          style={{
            padding: "20px 24px",
            borderRadius: 16,
            backgroundColor: "#070B16",
            border: `1px solid ${COLORS.emerald}44`,
            fontFamily: mono.fontFamily,
            fontSize: 22,
            color: COLORS.emerald,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ color: COLORS.textMuted }}>"within 30 days"</span>
          <span style={{ color: COLORS.cyan }}>→</span>
          <span>[0.18, -0.74, 0.91, 0.04, …]</span>
        </div>
      </div>

      {/* Connector 3 */}
      <svg
        width="920"
        height="48"
        viewBox="0 0 920 48"
        style={{ position: "absolute", left: SAFE.x, top: 1002 }}
      >
        <line
          x1="460"
          y1="0"
          x2="460"
          y2={48 * arrowDraw3}
          stroke={COLORS.amber}
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>

      {/* STEP 4: Vector DB Coordinate Map */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 1050,
          padding: "26px 32px",
          borderRadius: 30,
          backgroundColor: COLORS.card,
          border: `1.5px solid ${frame >= 275 ? COLORS.cyan : COLORS.border}`,
          opacity: interpolate(frame, [265, 282], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: mono.fontFamily,
            fontSize: 20,
            fontWeight: 700,
            color: COLORS.cyan,
            marginBottom: 14,
          }}
        >
          <span>4. VECTOR DATABASE (SEMANTIC SPACE)</span>
          <span style={{ color: COLORS.textDim }}>SIMILAR = NEAR</span>
        </div>

        <svg
          width="856"
          height="390"
          viewBox="0 0 856 390"
          style={{
            display: "block",
            borderRadius: 20,
            backgroundColor: "#070B16",
          }}
        >
          {/* Coordinate grid */}
          {[95, 195, 295].map((y) => (
            <line
              key={`h-${y}`}
              x1="0"
              y1={y}
              x2="856"
              y2={y}
              stroke="rgba(148,163,184,0.12)"
            />
          ))}
          {[214, 428, 642].map((x) => (
            <line
              key={`v-${x}`}
              x1={x}
              y1="0"
              x2={x}
              y2="390"
              stroke="rgba(148,163,184,0.12)"
            />
          ))}

          {/* Cluster halo circles */}
          <circle cx="182" cy="130" r="78" fill={`${COLORS.cyan}14`} stroke={`${COLORS.cyan}40`} strokeDasharray="6 6" />
          <circle cx="632" cy="152" r="68" fill={`${COLORS.indigo}14`} stroke={`${COLORS.indigo}40`} strokeDasharray="6 6" />
          <circle cx="456" cy="280" r="66" fill={`${COLORS.amber}12`} stroke={`${COLORS.amber}38`} strokeDasharray="6 6" />

          {/* Plotted vector points */}
          {VEC_POINTS.map((pt, i) => {
            const local = frame - pt.at;
            if (local < 0) return null;
            const r = interpolate(local, [0, 12], [0, 12], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.spring({ damping: 12 }),
            });
            return (
              <g key={i}>
                <circle cx={pt.x} cy={pt.y} r={r * 2.1} fill={`${pt.c}26`} />
                <circle cx={pt.x} cy={pt.y} r={r} fill={pt.c} />
                {pt.cluster ? (
                  <text
                    x={pt.x + 28}
                    y={pt.y - 42}
                    textAnchor="middle"
                    fill={pt.c}
                    fontFamily={mono.fontFamily}
                    fontSize="17"
                    fontWeight="700"
                  >
                    {pt.cluster}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom explanatory takeaway */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 1580,
          textAlign: "center",
          fontFamily: inter.fontFamily,
          fontSize: 34,
          fontWeight: 600,
          color: COLORS.textMuted,
          opacity: interpolate(frame, [385, 405], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        Chunks with <span style={{ color: COLORS.cyan }}>similar meaning</span>{" "}
        live close together.
      </div>
    </AbsoluteFill>
  );
};
