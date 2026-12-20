import React from "react";
import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { AbsoluteFill, staticFile } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { BRAND, resolveAccent } from "./brand";
import {
  BrandProgressBar,
  BrandSceneHeader,
  KaraokeCaptions,
} from "./BrandChrome";
import type { ReelScene, ReelScript } from "./schema";
import {
  getSceneWordTimings,
  sceneDurationFrames,
  TRANSITION_FRAMES,
} from "./timing";
import { CodeDiffScene } from "./scenes/CodeDiffScene";
import { ComparisonTableScene } from "./scenes/ComparisonTableScene";
import { HookProblemScene } from "./scenes/HookProblemScene";
import { KineticTitleScene } from "./scenes/KineticTitleScene";
import { PillarsScene } from "./scenes/PillarsScene";
import { PipelineFlowScene } from "./scenes/PipelineFlowScene";
import { SummaryCtaScene } from "./scenes/SummaryCtaScene";

const renderSceneBody = (scene: ReelScene) => {
  switch (scene.type) {
    case "hook-problem":
      return <HookProblemScene {...scene} />;
    case "kinetic-title":
      return <KineticTitleScene {...scene} />;
    case "pillars":
      return <PillarsScene {...scene} />;
    case "pipeline-flow":
      return <PipelineFlowScene {...scene} />;
    case "code-diff":
      return <CodeDiffScene {...scene} />;
    case "comparison-table":
      return <ComparisonTableScene {...scene} />;
    case "summary-cta":
      return <SummaryCtaScene {...scene} />;
  }
};

const pickTransition = (idx: number) => {
  const cycle = idx % 3;
  if (cycle === 0) return slide({ direction: "from-right" });
  if (cycle === 1) return wipe({ direction: "from-left" });
  return fade();
};

export const ReelEngine: React.FC<ReelScript> = (script) => {
  const musicPath = script.audioSrc ?? BRAND.audio.defaultTrack;
  const hasVoiceover = Boolean(
    script.voiceoverSrc || script.scenes.some((s) => Boolean(s.voiceoverSrc))
  );

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.colors.bg }}>
      {musicPath ? (
        <Audio
          src={staticFile(musicPath)}
          volume={hasVoiceover ? 0.16 : BRAND.audio.musicVolume}
        />
      ) : null}

      {/* Optional single-file voiceover track */}
      {script.voiceoverSrc ? (
        <Audio src={staticFile(script.voiceoverSrc)} volume={1} />
      ) : null}

      <TransitionSeries>
        {script.scenes.map((scene, idx) => {
          const durationInFrames = sceneDurationFrames(scene);
          const accentHex = resolveAccent(scene.accent);
          const words = getSceneWordTimings(scene);

          return (
            <React.Fragment key={scene.id}>
              <TransitionSeries.Sequence
                name={`${idx + 1}. ${scene.label}`}
                durationInFrames={durationInFrames}
              >
                <AbsoluteFill>
                  {scene.voiceoverSrc ? (
                    <Audio src={staticFile(scene.voiceoverSrc)} volume={1} />
                  ) : null}
                  <Backdrop
                    accent={accentHex}
                    secondary={BRAND.colors.secondary}
                  />
                  <BrandSceneHeader
                    index={idx}
                    total={script.scenes.length}
                    label={scene.label}
                    accent={scene.accent}
                  />
                  {renderSceneBody(scene)}
                  <KaraokeCaptions words={words} accent={scene.accent} />
                </AbsoluteFill>
              </TransitionSeries.Sequence>

              {idx < script.scenes.length - 1 ? (
                <TransitionSeries.Transition
                  presentation={pickTransition(idx)}
                  timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
                />
              ) : null}
            </React.Fragment>
          );
        })}
      </TransitionSeries>

      <BrandProgressBar />
    </AbsoluteFill>
  );
};
