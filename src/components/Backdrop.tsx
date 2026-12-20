import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { COLORS } from "../theme";

type BackdropProps = {
  readonly accent?: string;
  readonly secondary?: string;
  readonly gridOpacity?: number;
};

export const Backdrop: React.FC<BackdropProps> = ({
  accent = COLORS.cyan,
  secondary = COLORS.indigo,
  gridOpacity = 0.08,
}) => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame * 0.018) * 60;
  const driftY = Math.cos(frame * 0.014) * 50;
  const driftX2 = Math.cos(frame * 0.016) * 70;
  const driftY2 = Math.sin(frame * 0.012) * 60;
  const gridShift = interpolate(frame, [0, 360], [0, 72]);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg, overflow: "hidden" }}>
      {/* Ambient radial glow orbs */}
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          top: -260,
          left: -240,
          translate: `${driftX}px ${driftY}px`,
          background: `radial-gradient(circle, ${accent}38 0%, ${accent}10 42%, transparent 72%)`,
          filter: "blur(60px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 960,
          height: 960,
          borderRadius: "50%",
          bottom: -300,
          right: -280,
          translate: `${driftX2}px ${driftY2}px`,
          background: `radial-gradient(circle, ${secondary}38 0%, ${secondary}10 45%, transparent 72%)`,
          filter: "blur(70px)",
        }}
      />

      {/* Subtle moving architectural grid */}
      <div
        style={{
          position: "absolute",
          inset: -120,
          opacity: gridOpacity,
          translate: `0px ${gridShift % 72}px`,
          backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.45) 1px, transparent 1px),
                            linear-gradient(to bottom, rgba(255,255,255,0.45) 1px, transparent 1px)`,
          backgroundSize: "72px 72px",
          maskImage:
            "radial-gradient(ellipse 80% 70% at 50% 45%, black 35%, transparent 95%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 70% at 50% 45%, black 35%, transparent 95%)",
        }}
      />

      {/* Subtle vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 90% 85% at 50% 50%, transparent 45%, rgba(2,4,10,0.72) 100%)",
        }}
      />

      {/* Crisp SVG film grain texture */}
      <svg
        width="100%"
        height="100%"
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.045,
          pointerEvents: "none",
        }}
      >
        <filter id="remotion-lab-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="2"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#remotion-lab-grain)" />
      </svg>
    </AbsoluteFill>
  );
};
