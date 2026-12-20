import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
} from "remotion";
import { Backdrop } from "../components/Backdrop";
import { HudPill } from "../components/HudPill";
import { COLORS, inter, mono, SAFE } from "../theme";

type PipelineNode = {
  readonly title: string;
  readonly sub: string;
  readonly color: string;
  readonly x: number;
  readonly y: number;
  readonly activateAt: number;
};

const NODES: PipelineNode[] = [
  {
    title: "01. PROMPT",
    sub: "Natural language spec",
    color: COLORS.cyan,
    x: 40,
    y: 50,
    activateAt: 8,
  },
  {
    title: "02. AGENT SKILLS",
    sub: "remotion-dev/antigravity-plugin",
    color: COLORS.indigo,
    x: 40,
    y: 230,
    activateAt: 36,
  },
  {
    title: "03. REACT TSX",
    sub: "interpolate() + ThreeCanvas",
    color: COLORS.emerald,
    x: 40,
    y: 410,
    activateAt: 64,
  },
  {
    title: "04. CHROMIUM",
    sub: "Frame-exact GPU capture",
    color: COLORS.amber,
    x: 40,
    y: 590,
    activateAt: 92,
  },
  {
    title: "05. H.264 MP4",
    sub: "1080×1920 · Audio synced",
    color: COLORS.rose,
    x: 40,
    y: 770,
    activateAt: 120,
  },
];

const ArchitecturePipeline: React.FC = () => {
  const frame = useCurrentFrame();
  const drawProgress = interpolate(frame, [10, 130], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const packetY = interpolate(frame, [15, 140], [100, 820], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.x,
        right: SAFE.x,
        top: 230,
        opacity: interpolate(frame, [0, 14, 165, 185], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        translate: interpolate(frame, [165, 185], ["0px 0px", "-80px 0px"], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.4, 0, 1, 1),
        }),
      }}
    >
      <div
        style={{
          fontFamily: inter.fontFamily,
          fontSize: 82,
          fontWeight: 900,
          letterSpacing: "-0.04em",
          lineHeight: 1.0,
          color: COLORS.text,
          marginBottom: 16,
        }}
      >
        From Prompt to{" "}
        <span style={{ color: COLORS.indigo }}>Pixel Pipeline</span>
      </div>
      <div
        style={{
          fontFamily: inter.fontFamily,
          fontSize: 34,
          color: COLORS.textMuted,
          marginBottom: 42,
        }}
      >
        Self-drawing SVG architecture + animated data packets.
      </div>

      <div
        style={{
          position: "relative",
          height: 940,
          borderRadius: 40,
          backgroundColor: COLORS.card,
          border: `1px solid ${COLORS.border}`,
          overflow: "hidden",
        }}
      >
        {/* Vertical SVG conduit with animated stroke dash */}
        <svg
          width="920"
          height="940"
          viewBox="0 0 920 940"
          style={{ position: "absolute", inset: 0 }}
        >
          <defs>
            <linearGradient
              id="pipeGrad"
              gradientUnits="userSpaceOnUse"
              x1="120"
              y1="100"
              x2="120"
              y2="825"
            >
              <stop offset="0%" stopColor={COLORS.cyan} />
              <stop offset="50%" stopColor={COLORS.emerald} />
              <stop offset="100%" stopColor={COLORS.rose} />
            </linearGradient>
          </defs>
          {/* Background guide track */}
          <line
            x1="120"
            y1="100"
            x2="120"
            y2="825"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="6"
            strokeDasharray="10 10"
          />
          {/* Drawn glowing track */}
          <line
            x1="120"
            y1="100"
            x2="120"
            y2="825"
            stroke="url(#pipeGrad)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray="725"
            strokeDashoffset={725 * (1 - drawProgress)}
          />
          {/* Moving energy packet */}
          {frame >= 15 && frame <= 155 ? (
            <g>
              <circle cx="120" cy={packetY} r="22" fill="#22D3EE33" />
              <circle cx="120" cy={packetY} r="10" fill="#FFFFFF" />
            </g>
          ) : null}
        </svg>

        {NODES.map((node, i) => {
          const local = frame - node.activateAt;
          const active = local >= 0;
          const pulse = active
            ? interpolate(local, [0, 12, 28], [1, 1.04, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                output: "perceptual-scale",
              })
            : 1;

          return (
            <div
              key={node.title}
              style={{
                position: "absolute",
                left: node.x + 130,
                top: node.y,
                right: 44,
                height: 112,
                padding: "0 30px",
                borderRadius: 24,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                backgroundColor: active
                  ? "rgba(22, 30, 52, 0.96)"
                  : "rgba(12, 16, 28, 0.65)",
                border: `2px solid ${active ? node.color : COLORS.border}`,
                boxShadow: active ? `0 0 40px ${node.color}28` : "none",
                scale: pulse,
                translate: interpolate(
                  local,
                  [0, 18],
                  ["26px 0px", "0px 0px"],
                  {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                    easing: Easing.spring({ damping: 18, stiffness: 150 }),
                  }
                ),
                opacity: interpolate(frame, [i * 5, i * 5 + 12], [0.2, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: mono.fontFamily,
                    fontSize: 28,
                    fontWeight: 700,
                    color: active ? node.color : COLORS.textDim,
                  }}
                >
                  {node.title}
                </div>
                <div
                  style={{
                    marginTop: 4,
                    fontFamily: inter.fontFamily,
                    fontSize: 24,
                    color: active ? COLORS.text : COLORS.textDim,
                  }}
                >
                  {node.sub}
                </div>
              </div>
              <div
                style={{
                  fontFamily: mono.fontFamily,
                  fontSize: 19,
                  fontWeight: 700,
                  padding: "8px 16px",
                  borderRadius: 999,
                  color: active ? "#06080F" : COLORS.textDim,
                  backgroundColor: active
                    ? node.color
                    : "rgba(255,255,255,0.06)",
                }}
              >
                {active ? "DONE" : "WAIT"}
              </div>
            </div>
          );
        })}

        {/* Circle dot markers along line */}
        {NODES.map((node) => {
          const active = frame >= node.activateAt;
          return (
            <div
              key={`dot-${node.title}`}
              style={{
                position: "absolute",
                left: 103,
                top: node.y + 39,
                width: 34,
                height: 34,
                borderRadius: "50%",
                backgroundColor: active ? node.color : "#0F172A",
                border: `4px solid ${active ? "#FFFFFF" : COLORS.border}`,
                boxShadow: active ? `0 0 24px ${node.color}` : "none",
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

const CODE_LINES = [
  { text: "import { interpolate, Easing } from 'remotion';", color: "#93C5FD" },
  { text: "", color: "#F8FAFC" },
  { text: "export const ExplainerCard = () => {", color: "#E2E8F0" },
  { text: "  const frame = useCurrentFrame();", color: "#FCD34D" },
  { text: "  const scale = interpolate(frame, [0, 24], [0.9, 1], {", color: "#6EE7B7" },
  { text: "    easing: Easing.spring({ damping: 16 }),", color: "#C4B5FD" },
  { text: "    output: 'perceptual-scale',", color: "#F9A8D4" },
  { text: "  });", color: "#6EE7B7" },
  { text: "", color: "#F8FAFC" },
  { text: "  return <Card style={{ scale }} />;", color: "#38BDF8" },
  { text: "};", color: "#E2E8F0" },
];

const CodeEditorSimulator: React.FC = () => {
  const frame = useCurrentFrame();
  const visibleChars = Math.floor(
    interpolate(frame, [10, 92], [0, 340], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  // Cursor animation gliding to Render button and clicking at frame 108
  const cursorX = interpolate(frame, [74, 102], [240, 700], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const cursorY = interpolate(frame, [74, 102], [350, 745], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const clicked = frame >= 106;
  const buttonScale = interpolate(frame, [104, 108, 114], [1, 0.92, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    output: "perceptual-scale",
  });
  const renderPct = Math.round(
    interpolate(frame, [110, 158], [0, 100], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.25, 0.9, 0.35, 1),
    })
  );
  const done = renderPct >= 100;

  let remaining = visibleChars;

  return (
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
        translate: interpolate(frame, [0, 22], ["90px 0px", "0px 0px"], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.spring({ damping: 200 }),
        }),
      }}
    >
      <div
        style={{
          fontFamily: inter.fontFamily,
          fontSize: 82,
          fontWeight: 900,
          letterSpacing: "-0.04em",
          lineHeight: 1.0,
          color: COLORS.text,
          marginBottom: 16,
        }}
      >
        Simulated <span style={{ color: COLORS.emerald }}>IDE &amp; Render</span>
      </div>
      <div
        style={{
          fontFamily: inter.fontFamily,
          fontSize: 34,
          color: COLORS.textMuted,
          marginBottom: 42,
        }}
      >
        Live syntax typing, animated cursor click, and render progress UI.
      </div>

      {/* macOS style editor window */}
      <div
        style={{
          position: "relative",
          borderRadius: 34,
          backgroundColor: "#0B1020",
          border: `1px solid ${COLORS.borderBright}`,
          boxShadow: "0 36px 110px rgba(0,0,0,0.65)",
          overflow: "hidden",
        }}
      >
        {/* Window title bar */}
        <div
          style={{
            height: 76,
            padding: "0 32px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: "rgba(255,255,255,0.03)",
            borderBottom: `1px solid ${COLORS.border}`,
          }}
        >
          <div style={{ display: "flex", gap: 14 }}>
            <div style={{ width: 18, height: 18, borderRadius: "50%", backgroundColor: "#FB7185" }} />
            <div style={{ width: 18, height: 18, borderRadius: "50%", backgroundColor: "#FBBF24" }} />
            <div style={{ width: 18, height: 18, borderRadius: "50%", backgroundColor: "#34D399" }} />
          </div>
          <div
            style={{
              fontFamily: mono.fontFamily,
              fontSize: 22,
              color: COLORS.textMuted,
            }}
          >
            src/ExplainerCard.tsx
          </div>
          <div
            style={{
              fontFamily: mono.fontFamily,
              fontSize: 18,
              color: COLORS.emerald,
            }}
          >
            TSX
          </div>
        </div>

        {/* Code lines */}
        <div
          style={{
            padding: "38px 36px",
            minHeight: 580,
            fontFamily: mono.fontFamily,
            fontSize: 24,
            lineHeight: 1.72,
          }}
        >
          {CODE_LINES.map((line, i) => {
            const shown =
              remaining >= line.text.length
                ? line.text
                : remaining > 0
                  ? line.text.slice(0, remaining)
                  : "";
            const isCaretLine =
              remaining >= 0 && remaining <= line.text.length;
            remaining -= line.text.length;

            return (
              <div key={i} style={{ display: "flex", gap: 26 }}>
                <span
                  style={{
                    width: 34,
                    textAlign: "right",
                    color: COLORS.textDim,
                    userSelect: "none",
                  }}
                >
                  {i + 1}
                </span>
                <span style={{ color: line.color, whiteSpace: "pre" }}>
                  {shown}
                  {isCaretLine && Math.floor(frame / 8) % 2 === 0 ? (
                    <span
                      style={{
                        display: "inline-block",
                        width: 12,
                        height: 28,
                        backgroundColor: COLORS.cyan,
                        verticalAlign: "middle",
                        marginLeft: 2,
                      }}
                    />
                  ) : null}
                </span>
              </div>
            );
          })}
        </div>

        {/* Bottom action bar */}
        <div
          style={{
            padding: "28px 36px",
            borderTop: `1px solid ${COLORS.border}`,
            backgroundColor: "rgba(255,255,255,0.025)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 24,
          }}
        >
          <div style={{ flex: 1 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontFamily: mono.fontFamily,
                fontSize: 20,
                marginBottom: 10,
              }}
            >
              <span style={{ color: done ? COLORS.emerald : COLORS.textMuted }}>
                {done
                  ? "RENDER COMPLETE"
                  : clicked
                    ? "ENCODING H.264..."
                    : "READY TO RENDER"}
              </span>
              <span style={{ color: COLORS.text, fontWeight: 700 }}>
                {renderPct}%
              </span>
            </div>
            <div
              style={{
                height: 14,
                borderRadius: 999,
                backgroundColor: "rgba(255,255,255,0.08)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${renderPct}%`,
                  height: "100%",
                  borderRadius: 999,
                  background: done
                    ? COLORS.emerald
                    : `linear-gradient(90deg, ${COLORS.cyan}, ${COLORS.indigo})`,
                }}
              />
            </div>
          </div>

          <div
            style={{
              padding: "20px 36px",
              borderRadius: 18,
              background: done
                ? COLORS.emerald
                : `linear-gradient(135deg, ${COLORS.cyan}, ${COLORS.indigo})`,
              color: "#06080F",
              fontFamily: mono.fontFamily,
              fontSize: 24,
              fontWeight: 800,
              scale: buttonScale,
              boxShadow: `0 0 32px ${done ? COLORS.emerald : COLORS.cyan}55`,
            }}
          >
            {done ? "✓ EXPORTED" : "Render MP4"}
          </div>
        </div>

        {/* Simulated animated pointer cursor */}
        {frame >= 70 && frame <= 145 ? (
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              translate: `${cursorX}px ${cursorY}px`,
              filter: "drop-shadow(0 8px 18px rgba(0,0,0,0.6))",
              opacity: interpolate(frame, [70, 78, 136, 145], [0, 1, 1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            <path
              d="M4 2 L4 20 L9 15 L13 22 L16 20 L12 13 L19 13 Z"
              fill="#FFFFFF"
              stroke="#06080F"
              strokeWidth="1.4"
            />
          </svg>
        ) : null}
      </div>

      {/* Confirmation Toast */}
      {done ? (
        <div
          style={{
            marginTop: 34,
            padding: "26px 36px",
            borderRadius: 24,
            backgroundColor: "rgba(16, 185, 129, 0.16)",
            border: `1.5px solid ${COLORS.emerald}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            translate: interpolate(frame, [158, 174], ["0px 30px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.spring({ damping: 16 }),
            }),
            opacity: interpolate(frame, [158, 170], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <span
            style={{
              fontFamily: mono.fontFamily,
              fontSize: 25,
              fontWeight: 700,
              color: COLORS.emerald,
            }}
          >
            out/explainer.mp4 saved
          </span>
          <span
            style={{
              fontFamily: mono.fontFamily,
              fontSize: 22,
              color: COLORS.text,
            }}
          >
            1080×1920 · 30 FPS
          </span>
        </div>
      ) : null}
    </div>
  );
};

export const Tier2ExplainerUI: React.FC = () => {
  return (
    <AbsoluteFill>
      <Backdrop accent={COLORS.indigo} secondary={COLORS.emerald} />
      <HudPill
        tier="TIER 02"
        label="TECH EXPLAINER & UI"
        accent={COLORS.indigo}
        rightLabel="9:16 · 12S"
      />
      <Sequence from={0} durationInFrames={190} layout="none">
        <ArchitecturePipeline />
      </Sequence>
      <Sequence from={172} durationInFrames={188} layout="none">
        <CodeEditorSimulator />
      </Sequence>
    </AbsoluteFill>
  );
};
