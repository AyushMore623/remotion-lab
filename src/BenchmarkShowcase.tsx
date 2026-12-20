import React from "react";
import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { AbsoluteFill, staticFile } from "remotion";
import { Tier1Typography } from "./tiers/Tier1Typography";
import { Tier2ExplainerUI } from "./tiers/Tier2ExplainerUI";
import { Tier3DataMapsAudio } from "./tiers/Tier3DataMapsAudio";
import { Tier4ThreeDJson } from "./tiers/Tier4ThreeDJson";

// Total = 300 + 360 + 360 + 300 - (18 + 18 + 18) = 1266 frames (~42.2s @ 30fps)
export const SHOWCASE_DURATION = 1266;

export const BenchmarkShowcase: React.FC = () => {
  return (
    <AbsoluteFill>
      <Audio src={staticFile("audio/benchmark-track.wav")} volume={0.72} />
      <TransitionSeries>
        <TransitionSeries.Sequence name="Tier 1 - Motion & Typography" durationInFrames={300}>
          <Tier1Typography />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: 18 })}
        />

        <TransitionSeries.Sequence name="Tier 2 - Tech Explainer & UI" durationInFrames={360}>
          <Tier2ExplainerUI />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-left" })}
          timing={linearTiming({ durationInFrames: 18 })}
        />

        <TransitionSeries.Sequence name="Tier 3 - Data, Maps & Audio" durationInFrames={360}>
          <Tier3DataMapsAudio withAudio={false} />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 18 })}
        />

        <TransitionSeries.Sequence name="Tier 4 - 3D & JSON Template" durationInFrames={300}>
          <Tier4ThreeDJson
            headline="Render at Scale."
            subtitle="Three.js WebGL + Zod schema batch props."
            badge="JSON-DRIVEN TEMPLATE"
            accentColor="#22D3EE"
            secondaryColor="#818CF8"
            statValue="1,000+"
            statLabel="VARIANTS / TEMPLATE"
          />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
