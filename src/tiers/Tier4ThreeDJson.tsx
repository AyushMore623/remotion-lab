import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { zColor } from "@remotion/zod-types";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { HudPill } from "../components/HudPill";
import { COLORS, inter, mono, SAFE } from "../theme";

export const Tier4Schema = z.object({
  headline: z.string(),
  subtitle: z.string(),
  badge: z.string(),
  accentColor: zColor(),
  secondaryColor: zColor(),
  statValue: z.string(),
  statLabel: z.string(),
});

export type Tier4Props = z.infer<typeof Tier4Schema>;

const Starfield: React.FC<{ readonly accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const points = useMemo(() => {
    const arr: Array<{ x: number; y: number; z: number; s: number }> = [];
    let seed = 42069;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };
    for (let i = 0; i < 90; i++) {
      const r = 4.5 + rand() * 7.5;
      const theta = rand() * Math.PI * 2;
      const phi = (rand() - 0.5) * Math.PI;
      arr.push({
        x: r * Math.cos(phi) * Math.cos(theta),
        y: r * Math.sin(phi),
        z: r * Math.cos(phi) * Math.sin(theta),
        s: 0.03 + rand() * 0.055,
      });
    }
    return arr;
  }, []);

  return (
    <group rotation={[0, frame * 0.004, frame * 0.0015]}>
      {points.map((p, i) => (
        <mesh key={i} position={[p.x, p.y, p.z]}>
          <sphereGeometry args={[p.s, 8, 8]} />
          <meshBasicMaterial color={i % 3 === 0 ? accent : "#94A3B8"} />
        </mesh>
      ))}
    </group>
  );
};

const Scene3D: React.FC<{
  readonly accentColor: string;
  readonly secondaryColor: string;
}> = ({ accentColor, secondaryColor }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progress = interpolate(frame, [0, durationInFrames], [0, Math.PI * 2]);
  const floatY = Math.sin(frame * 0.07) * 0.22;
  const heroScale = interpolate(frame, [0, 32], [0.4, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 14, stiffness: 110 }),
  });

  const satellites = [0, 1, 2, 3, 4, 5].map((i) => {
    const angle = progress * 1.4 + (i * Math.PI * 2) / 6;
    const radius = 2.65;
    return {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle * 2) * 0.55,
      z: Math.sin(angle) * radius,
      rot: frame * 0.04 + i,
      color: i % 2 === 0 ? accentColor : secondaryColor,
    };
  });

  return (
    <>
      <color attach="background" args={["#05070E"]} />
      <fog attach="fog" args={["#05070E", 8, 22]} />

      {/* Three-point studio lighting */}
      <ambientLight intensity={0.45} />
      <directionalLight position={[6, 8, 6]} intensity={1.8} color="#FFFFFF" />
      <pointLight
        position={[-5, 2, 4]}
        intensity={22}
        distance={18}
        color={accentColor}
      />
      <pointLight
        position={[5, -4, -3]}
        intensity={24}
        distance={18}
        color={secondaryColor}
      />

      <Starfield accent={accentColor} />

      {/* Central kinetic 3D sculpture */}
      <group
        position={[0, -0.35 + floatY, 0]}
        scale={[heroScale * 0.9, heroScale * 0.9, heroScale * 0.9]}
      >
        <mesh rotation={[frame * 0.018, frame * 0.028, 0]}>
          <torusKnotGeometry args={[1.05, 0.28, 160, 28]} />
          <meshStandardMaterial
            color="#E2E8F0"
            metalness={0.82}
            roughness={0.18}
            emissive={accentColor}
            emissiveIntensity={0.2}
          />
        </mesh>

        {/* Inner glowing icosahedron core */}
        <mesh rotation={[-frame * 0.025, frame * 0.02, 0]}>
          <icosahedronGeometry args={[0.52, 0]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={0.85}
            wireframe
          />
        </mesh>

        {/* Orbital rings */}
        <mesh rotation={[Math.PI * 0.42, 0.25, frame * 0.012]}>
          <torusGeometry args={[2.65, 0.028, 16, 120]} />
          <meshBasicMaterial color={accentColor} transparent opacity={0.55} />
        </mesh>
        <mesh rotation={[Math.PI * 0.56, -0.35, -frame * 0.015]}>
          <torusGeometry args={[3.0, 0.02, 16, 120]} />
          <meshBasicMaterial color={secondaryColor} transparent opacity={0.45} />
        </mesh>

        {/* Orbiting satellite cubes */}
        {satellites.map((s, idx) => (
          <mesh
            key={idx}
            position={[s.x, s.y, s.z]}
            rotation={[s.rot, s.rot * 1.2, 0]}
          >
            <boxGeometry args={[0.3, 0.3, 0.3]} />
            <meshStandardMaterial
              color={s.color}
              metalness={0.6}
              roughness={0.25}
              emissive={s.color}
              emissiveIntensity={0.35}
            />
          </mesh>
        ))}
      </group>
    </>
  );
};

export const Tier4ThreeDJson: React.FC<Tier4Props> = ({
  headline,
  subtitle,
  badge,
  accentColor,
  secondaryColor,
  statValue,
  statLabel,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const camDeg = ((frame * 1.2) % 360).toFixed(1);

  return (
    <AbsoluteFill style={{ backgroundColor: "#05070E" }}>
      {/* Live WebGL 3D Canvas driven 100% by useCurrentFrame() */}
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: 44, position: [0, 0.4, 10.6] }}
      >
        <Scene3D accentColor={accentColor} secondaryColor={secondaryColor} />
      </ThreeCanvas>

      {/* Subtle top/bottom gradient scrims for crisp readability */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "linear-gradient(180deg, rgba(5,7,14,0.78) 0%, transparent 28%, transparent 62%, rgba(5,7,14,0.92) 100%)",
        }}
      />

      <HudPill
        tier="TIER 04"
        label="3D & JSON TEMPLATE"
        accent={accentColor}
        rightLabel={`CAM ${camDeg}°`}
      />

      {/* Top headline over 3D canvas */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 235,
          opacity: interpolate(frame, [0, 18], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [0, 22], ["0px 32px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 200 }),
          }),
        }}
      >
        <div
          style={{
            display: "inline-block",
            padding: "10px 20px",
            borderRadius: 999,
            backgroundColor: `${accentColor}22`,
            border: `1px solid ${accentColor}77`,
            fontFamily: mono.fontFamily,
            fontSize: 20,
            fontWeight: 700,
            color: accentColor,
            letterSpacing: "0.08em",
            marginBottom: 20,
          }}
        >
          {badge}
        </div>
        <div
          style={{
            fontFamily: inter.fontFamily,
            fontSize: 88,
            fontWeight: 900,
            lineHeight: 0.98,
            letterSpacing: "-0.04em",
            color: COLORS.text,
          }}
        >
          {headline}
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily: inter.fontFamily,
            fontSize: 34,
            color: COLORS.textMuted,
          }}
        >
          {subtitle}
        </div>
      </div>

      {/* Bottom parameterized glass HUD card */}
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          bottom: SAFE.bottom,
          padding: "34px 40px",
          borderRadius: 32,
          backgroundColor: "rgba(10, 14, 26, 0.78)",
          border: `1px solid ${accentColor}55`,
          backdropFilter: "blur(16px)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          opacity: interpolate(frame, [16, 36], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [16, 36], ["0px 44px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 200 }),
          }),
        }}
      >
        <div>
          <div
            style={{
              fontFamily: mono.fontFamily,
              fontSize: 20,
              color: COLORS.textMuted,
              letterSpacing: "0.08em",
            }}
          >
            {statLabel}
          </div>
          <div
            style={{
              marginTop: 6,
              fontFamily: inter.fontFamily,
              fontSize: 64,
              fontWeight: 900,
              color: accentColor,
              lineHeight: 1,
            }}
          >
            {statValue}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div
            style={{
              fontFamily: mono.fontFamily,
              fontSize: 20,
              color: COLORS.textDim,
            }}
          >
            THREE.JS + ZOD
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: mono.fontFamily,
              fontSize: 26,
              fontWeight: 700,
              color: COLORS.text,
            }}
          >
            FRAME {String(frame).padStart(3, "0")}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
