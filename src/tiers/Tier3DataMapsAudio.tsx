import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import audioEnvelope from "../data/audioEnvelope.json";
import { Backdrop } from "../components/Backdrop";
import { HudPill } from "../components/HudPill";
import { COLORS, inter, mono, SAFE } from "../theme";

type Tier3Props = {
  readonly withAudio?: boolean;
};

const METRICS = [
  { label: "TYPOGRAPHY", value: 96, color: COLORS.cyan },
  { label: "SYNC", value: 99, color: COLORS.emerald },
  { label: "BATCH SCALE", value: 100, color: COLORS.indigo },
  { label: "3D DEPTH", value: 92, color: COLORS.amber },
];

const CAPTION_WORDS = [
  { word: "Live", start: 0, end: 18 },
  { word: "data,", start: 18, end: 42 },
  { word: "global", start: 42, end: 68 },
  { word: "routes,", start: 68, end: 98 },
  { word: "and", start: 98, end: 118 },
  { word: "beat-synced", start: 118, end: 158 },
  { word: "audio", start: 158, end: 188 },
  { word: "rendered", start: 188, end: 222 },
  { word: "with", start: 222, end: 242 },
  { word: "zero", start: 242, end: 268 },
  { word: "timeline", start: 268, end: 306 },
  { word: "drift.", start: 306, end: 360 },
];

const DataChartCard: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.x,
        right: SAFE.x,
        top: 220,
        padding: "36px 40px",
        borderRadius: 34,
        backgroundColor: COLORS.card,
        border: `1px solid ${COLORS.border}`,
        opacity: interpolate(frame, [0, 16], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        translate: interpolate(frame, [0, 22], ["0px 44px", "0px 0px"], {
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
          marginBottom: 28,
        }}
      >
        <span
          style={{
            fontFamily: mono.fontFamily,
            fontSize: 23,
            fontWeight: 700,
            color: COLORS.text,
            letterSpacing: "0.08em",
          }}
        >
          CAPABILITY SCOREBOARD
        </span>
        <span
          style={{
            fontFamily: mono.fontFamily,
            fontSize: 20,
            color: COLORS.emerald,
          }}
        >
          ANIMATED BAR VIZ
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {METRICS.map((m, i) => {
          const local = frame - 12 - i * 10;
          const pct = interpolate(local, [0, 48], [0, m.value], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          });
          return (
            <div key={m.label}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 8,
                  fontFamily: mono.fontFamily,
                  fontSize: 22,
                }}
              >
                <span style={{ color: COLORS.textMuted, fontWeight: 600 }}>
                  {m.label}
                </span>
                <span style={{ color: m.color, fontWeight: 800 }}>
                  {Math.round(pct)}%
                </span>
              </div>
              <div
                style={{
                  height: 24,
                  borderRadius: 999,
                  backgroundColor: "rgba(255,255,255,0.06)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${pct}%`,
                    height: "100%",
                    borderRadius: 999,
                    background: `linear-gradient(90deg, ${m.color}55, ${m.color})`,
                    boxShadow: `0 0 22px ${m.color}55`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Quadratic bezier interpolation helper for crisp map bead
function qBezier(p0: number, p1: number, p2: number, t: number): number {
  const mt = 1 - t;
  return mt * mt * p0 + 2 * mt * t * p1 + t * t * p2;
}

const VectorRouteMap: React.FC = () => {
  const frame = useCurrentFrame();

  // Leg 1: Mumbai (640, 260) -> Zurich (445, 165)
  // Leg 2: Zurich (445, 165) -> San Francisco (145, 195)
  const route1 = interpolate(frame, [24, 130], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.9, 0.35, 1),
  });
  const route2 = interpolate(frame, [130, 265], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.9, 0.35, 1),
  });

  const beadX =
    frame < 130
      ? qBezier(640, 540, 445, route1)
      : qBezier(445, 290, 145, route2);
  const beadY =
    frame < 130
      ? qBezier(260, 125, 165, route1)
      : qBezier(165, 85, 195, route2);

  const pinPulse = 1 + 0.35 * Math.sin(frame * 0.18);

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.x,
        right: SAFE.x,
        top: 660,
        padding: "30px 36px",
        borderRadius: 34,
        backgroundColor: COLORS.card,
        border: `1px solid ${COLORS.border}`,
        opacity: interpolate(frame, [12, 28], [0, 1], {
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
          marginBottom: 16,
        }}
      >
        <span
          style={{
            fontFamily: mono.fontFamily,
            fontSize: 22,
            fontWeight: 700,
            color: COLORS.text,
            letterSpacing: "0.08em",
          }}
        >
          GLOBAL ROUTE FLYOVER
        </span>
        <span
          style={{
            fontFamily: mono.fontFamily,
            fontSize: 19,
            color: COLORS.amber,
          }}
        >
          BOM → ZRH → SFO
        </span>
      </div>

      <svg
        width="848"
        height="390"
        viewBox="0 0 848 390"
        style={{ display: "block", borderRadius: 24, backgroundColor: "#080D1B" }}
      >
        {/* Lat/Lon subtle grid */}
        {[95, 190, 285].map((y) => (
          <line
            key={`h-${y}`}
            x1="0"
            y1={y}
            x2="848"
            y2={y}
            stroke="rgba(148,163,184,0.1)"
            strokeWidth="1"
          />
        ))}
        {[170, 340, 510, 680].map((x) => (
          <line
            key={`v-${x}`}
            x1={x}
            y1="0"
            x2={x}
            y2="390"
            stroke="rgba(148,163,184,0.1)"
            strokeWidth="1"
          />
        ))}

        {/* Stylized simplified continents */}
        <path
          d="M65,130 L155,105 L235,120 L255,175 L210,225 L165,245 L140,210 L90,205 Z"
          fill="#162238"
          stroke="rgba(34,211,238,0.22)"
          strokeWidth="1.5"
        />
        <path
          d="M195,245 L250,255 L280,310 L250,365 L215,355 L205,295 Z"
          fill="#162238"
          stroke="rgba(34,211,238,0.22)"
          strokeWidth="1.5"
        />
        <path
          d="M390,115 L495,95 L535,145 L515,190 L440,195 L385,165 Z"
          fill="#162238"
          stroke="rgba(34,211,238,0.22)"
          strokeWidth="1.5"
        />
        <path
          d="M405,210 L495,205 L535,270 L500,340 L445,345 L415,280 Z"
          fill="#162238"
          stroke="rgba(34,211,238,0.22)"
          strokeWidth="1.5"
        />
        <path
          d="M525,115 L715,95 L775,170 L725,240 L635,290 L575,245 L530,190 Z"
          fill="#162238"
          stroke="rgba(34,211,238,0.22)"
          strokeWidth="1.5"
        />
        <path
          d="M685,295 L765,290 L785,340 L725,355 L680,330 Z"
          fill="#162238"
          stroke="rgba(34,211,238,0.22)"
          strokeWidth="1.5"
        />

        {/* Arc 1: Mumbai -> Zurich */}
        <path
          d="M 640 260 Q 540 125 445 165"
          fill="none"
          stroke={COLORS.cyan}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray="300"
          strokeDashoffset={300 * (1 - route1)}
        />
        {/* Arc 2: Zurich -> San Francisco */}
        <path
          d="M 445 165 Q 290 85 145 195"
          fill="none"
          stroke={COLORS.amber}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray="380"
          strokeDashoffset={380 * (1 - route2)}
        />

        {/* Destination pins */}
        {[
          { label: "MUMBAI", x: 640, y: 260, c: COLORS.cyan, show: true },
          { label: "ZURICH", x: 445, y: 165, c: COLORS.indigo, show: frame >= 120 },
          { label: "SAN FRANCISCO", x: 145, y: 195, c: COLORS.amber, show: frame >= 255 },
        ].map((pin) => (
          <g key={pin.label}>
            {pin.show ? (
              <circle
                cx={pin.x}
                cy={pin.y}
                r={14 * pinPulse}
                fill={`${pin.c}30`}
              />
            ) : null}
            <circle cx={pin.x} cy={pin.y} r="7" fill={pin.c} />
            <text
              x={pin.x}
              y={pin.y + 30}
              textAnchor="middle"
              fill={COLORS.text}
              fontFamily={mono.fontFamily}
              fontSize="16"
              fontWeight="700"
            >
              {pin.label}
            </text>
          </g>
        ))}

        {/* Moving plane pulse marker */}
        {frame >= 24 && frame <= 275 ? (
          <g>
            <circle cx={beadX} cy={beadY} r="18" fill="#FFFFFF28" />
            <circle cx={beadX} cy={beadY} r="7" fill="#FFFFFF" />
          </g>
        ) : null}
      </svg>
    </div>
  );
};

const AudioSpectrumAndCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const safeFrame = Math.min(audioEnvelope.bands.length - 1, frame);
  const bands = audioEnvelope.bands[safeFrame];

  // Show a crisp 3-word window for single-line Reels-style karaoke captions
  const activeWordIdx = Math.max(
    0,
    CAPTION_WORDS.findIndex((w) => frame >= w.start && frame < w.end)
  );
  const windowStart = Math.floor(activeWordIdx / 3) * 3;
  const visibleWords = CAPTION_WORDS.slice(windowStart, windowStart + 3);

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.x,
        right: SAFE.x,
        bottom: SAFE.bottom,
        display: "flex",
        flexDirection: "column",
        gap: 28,
      }}
    >
      {/* Audio-reactive spectrum derived from actual benchmark-track.wav */}
      <div
        style={{
          padding: "24px 32px",
          borderRadius: 28,
          backgroundColor: COLORS.card,
          border: `1px solid ${COLORS.border}`,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: mono.fontFamily,
            fontSize: 18,
            color: COLORS.textDim,
            marginBottom: 16,
          }}
        >
          <span>AUDIO SPECTRUM // 120 BPM WAV</span>
          <span style={{ color: COLORS.emerald }}>● SYNCED</span>
        </div>
        <div
          style={{
            height: 112,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          {bands.map((amp, i) => {
            const gain = i < 9 ? 1.0 : i < 19 ? 1.65 : 2.35;
            const boosted = Math.min(1, amp * gain);
            const barHeight = Math.max(14, Math.round(boosted * 108));
            const color =
              i < 9 ? COLORS.cyan : i < 19 ? COLORS.indigo : COLORS.emerald;
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: barHeight,
                  borderRadius: 8,
                  background: `linear-gradient(to top, ${color}88, ${color})`,
                  boxShadow: boosted > 0.6 ? `0 0 18px ${color}88` : "none",
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Karaoke word-by-word caption strip */}
      <div
        style={{
          minHeight: 140,
          display: "flex",
          flexWrap: "nowrap",
          justifyContent: "center",
          alignItems: "center",
          gap: 16,
          padding: "26px 28px",
          borderRadius: 28,
          backgroundColor: "rgba(6, 8, 15, 0.85)",
          border: `1px solid ${COLORS.borderBright}`,
        }}
      >
        {visibleWords.map((item) => {
          const isActive = frame >= item.start && frame < item.end;
          const local = frame - item.start;
          return (
            <span
              key={item.word + item.start}
              style={{
                fontFamily: inter.fontFamily,
                fontSize: 48,
                fontWeight: 900,
                letterSpacing: "-0.02em",
                whiteSpace: "nowrap",
                padding: "8px 20px",
                borderRadius: 16,
                color: isActive ? "#06080F" : COLORS.text,
                backgroundColor: isActive ? COLORS.amber : "transparent",
                scale: isActive
                  ? interpolate(local, [0, 6], [0.92, 1.06], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                      output: "perceptual-scale",
                    })
                  : 1,
              }}
            >
              {item.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const Tier3DataMapsAudio: React.FC<Tier3Props> = ({
  withAudio = true,
}) => {
  return (
    <AbsoluteFill>
      {withAudio ? (
        <Audio src={staticFile("audio/benchmark-track.wav")} volume={0.75} />
      ) : null}
      <Backdrop accent={COLORS.emerald} secondary={COLORS.amber} />
      <HudPill
        tier="TIER 03"
        label="DATA · MAPS · AUDIO"
        accent={COLORS.emerald}
        rightLabel="9:16 · 12S"
      />
      <DataChartCard />
      <VectorRouteMap />
      <AudioSpectrumAndCaptions />
    </AbsoluteFill>
  );
};
