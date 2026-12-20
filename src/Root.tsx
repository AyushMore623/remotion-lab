import React from "react";
import { Composition, Folder } from "remotion";
import defaultRedisScript from "../content/scripts/sys-redis-01.json";
import { BenchmarkShowcase, SHOWCASE_DURATION } from "./BenchmarkShowcase";
import { BRAND } from "./engine/brand";
import { ReelEngine } from "./engine/ReelEngine";
import { ReelScriptSchema, type ReelScript } from "./engine/schema";
import { calculateReelTotalFrames } from "./engine/timing";
import { RAG_EXPLAINER_DURATION, RagExplainer80s } from "./rag/RagExplainer80s";
import { Tier1Typography } from "./tiers/Tier1Typography";
import { Tier2ExplainerUI } from "./tiers/Tier2ExplainerUI";
import { Tier3DataMapsAudio } from "./tiers/Tier3DataMapsAudio";
import { Tier4Schema, Tier4ThreeDJson } from "./tiers/Tier4ThreeDJson";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Brand-locked @ai.learnvora daily pipeline engine */}
      <Composition
        id="LearnvoraReel"
        component={ReelEngine}
        durationInFrames={calculateReelTotalFrames(defaultRedisScript as ReelScript)}
        fps={BRAND.video.fps}
        width={BRAND.video.width}
        height={BRAND.video.height}
        schema={ReelScriptSchema}
        defaultProps={defaultRedisScript as ReelScript}
        calculateMetadata={({ props }) => ({
          durationInFrames: calculateReelTotalFrames(props, BRAND.video.fps),
          fps: BRAND.video.fps,
          width: BRAND.video.width,
          height: BRAND.video.height,
        })}
      />

      <Composition
        id="RagExplainer80s"
        component={RagExplainer80s}
        durationInFrames={RAG_EXPLAINER_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />

      <Composition
        id="BenchmarkShowcase"
        component={BenchmarkShowcase}
        durationInFrames={SHOWCASE_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />

      <Folder name="Benchmark-Tiers">
        <Composition
          id="Tier1-Typography"
          component={Tier1Typography}
          durationInFrames={300}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Tier2-ExplainerUI"
          component={Tier2ExplainerUI}
          durationInFrames={360}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Tier3-DataMapsAudio"
          component={Tier3DataMapsAudio}
          durationInFrames={360}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ withAudio: true }}
        />
        <Composition
          id="Tier4-ThreeDAndJson"
          component={Tier4ThreeDJson}
          durationInFrames={300}
          fps={30}
          width={1080}
          height={1920}
          schema={Tier4Schema}
          defaultProps={{
            headline: "Render at Scale.",
            subtitle: "Three.js WebGL + Zod schema batch props.",
            badge: "JSON-DRIVEN TEMPLATE",
            accentColor: "#22D3EE",
            secondaryColor: "#818CF8",
            statValue: "1,000+",
            statLabel: "VARIANTS / TEMPLATE",
          }}
        />
      </Folder>
    </>
  );
};
