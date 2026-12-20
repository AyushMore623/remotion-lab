import React from "react";
import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { AbsoluteFill, staticFile } from "remotion";
import { RagProgressBar } from "./RagProgressBar";
import { Scene1Hook } from "./Scene1Hook";
import { Scene2Concept } from "./Scene2Concept";
import { Scene3Indexing } from "./Scene3Indexing";
import { Scene4Retrieval } from "./Scene4Retrieval";
import { Scene5Generation } from "./Scene5Generation";
import { Scene6Summary } from "./Scene6Summary";

// 345 + 375 + 465 + 465 + 465 + 360 - (5 * 15) = 2475 - 75 = 2400 frames = exact 80.0s @ 30fps
export const RAG_EXPLAINER_DURATION = 2400;

export const RagExplainer80s: React.FC = () => {
  return (
    <AbsoluteFill>
      <Audio src={staticFile("audio/rag-explainer-80s.wav")} volume={0.82} />

      <TransitionSeries>
        <TransitionSeries.Sequence name="01 - The Problem Hook" durationInFrames={345}>
          <Scene1Hook />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: 15 })}
        />

        <TransitionSeries.Sequence name="02 - Introducing RAG" durationInFrames={375}>
          <Scene2Concept />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-left" })}
          timing={linearTiming({ durationInFrames: 15 })}
        />

        <TransitionSeries.Sequence name="03 - Phase 1 Indexing" durationInFrames={465}>
          <Scene3Indexing />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-bottom" })}
          timing={linearTiming({ durationInFrames: 15 })}
        />

        <TransitionSeries.Sequence name="04 - Phase 2 Retrieval" durationInFrames={465}>
          <Scene4Retrieval />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: 15 })}
        />

        <TransitionSeries.Sequence name="05 - Phase 3 Generation" durationInFrames={465}>
          <Scene5Generation />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 15 })}
        />

        <TransitionSeries.Sequence name="06 - Impact & Summary" durationInFrames={360}>
          <Scene6Summary />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <RagProgressBar />
    </AbsoluteFill>
  );
};
