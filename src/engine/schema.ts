import { z } from "zod";

export const AccentSchema = z.enum([
  "primary",
  "secondary",
  "success",
  "warning",
  "danger",
]);

export const WordTimestampSchema = z.object({
  word: z.string(),
  startMs: z.number().nonnegative(),
  endMs: z.number().nonnegative(),
});

const BaseSceneFields = {
  id: z.string(),
  label: z.string(),
  durationSec: z.number().min(3).max(25),
  narration: z.string(),
  accent: AccentSchema.default("primary"),
  voiceoverSrc: z.string().optional(),
  words: z.array(WordTimestampSchema).optional(),
};

export const HookProblemSceneSchema = z.object({
  ...BaseSceneFields,
  type: z.literal("hook-problem"),
  headlineLine1: z.string(),
  headlineAccent: z.string(),
  promptLabel: z.string().default("USER PROMPT"),
  promptText: z.string(),
  badAnswerLabel: z.string().default("TYPICAL OUTPUT"),
  badAnswerText: z.string(),
  stampText: z.string().default("WRONG"),
  blockers: z
    .array(
      z.object({
        title: z.string(),
        subtitle: z.string(),
      })
    )
    .max(2)
    .default([]),
  bridgeText: z.string().optional(),
});

export const KineticTitleSceneSchema = z.object({
  ...BaseSceneFields,
  type: z.literal("kinetic-title"),
  eyebrow: z.string().optional(),
  lines: z
    .array(
      z.object({
        text: z.string(),
        accent: AccentSchema.optional(),
      })
    )
    .min(1)
    .max(4),
  subtitle: z.string(),
  badge: z.string().optional(),
});

export const PillarsSceneSchema = z.object({
  ...BaseSceneFields,
  type: z.literal("pillars"),
  headline: z.string(),
  headlineAccent: z.string().optional(),
  items: z
    .array(
      z.object({
        tag: z.string(),
        title: z.string(),
        description: z.string(),
        accent: AccentSchema.default("primary"),
      })
    )
    .min(2)
    .max(4),
  footnote: z.string().optional(),
});

export const PipelineFlowSceneSchema = z.object({
  ...BaseSceneFields,
  type: z.literal("pipeline-flow"),
  headline: z.string(),
  headlineAccent: z.string().optional(),
  subtitle: z.string().optional(),
  steps: z
    .array(
      z.object({
        title: z.string(),
        subtitle: z.string(),
        badge: z.string().default("DONE"),
        accent: AccentSchema.default("primary"),
      })
    )
    .min(3)
    .max(5),
});

export const CodeDiffSceneSchema = z.object({
  ...BaseSceneFields,
  type: z.literal("code-diff"),
  headline: z.string(),
  headlineAccent: z.string().optional(),
  fileName: z.string().default("example.ts"),
  badTitle: z.string().default("SLOW / WRONG"),
  badCode: z.array(z.string()).min(1).max(7),
  goodTitle: z.string().default("FAST / CLEAN"),
  goodCode: z.array(z.string()).min(1).max(7),
  takeaway: z.string().optional(),
});

export const ComparisonTableSceneSchema = z.object({
  ...BaseSceneFields,
  type: z.literal("comparison-table"),
  eyebrow: z.string().optional(),
  headline: z.string(),
  headlineAccent: z.string().optional(),
  leftHeader: z.string().default("BEFORE"),
  rightHeader: z.string().default("AFTER"),
  rows: z
    .array(
      z.object({
        metric: z.string(),
        left: z.string(),
        right: z.string(),
      })
    )
    .min(2)
    .max(5),
  footnote: z.string().optional(),
});

export const SummaryCtaSceneSchema = z.object({
  ...BaseSceneFields,
  type: z.literal("summary-cta"),
  headline: z.string(),
  headlineAccent: z.string(),
  cheatSheet: z.array(z.string()).min(2).max(4),
  ctaKeyword: z.string(),
  ctaText: z.string(),
});

export const ReelSceneSchema = z.discriminatedUnion("type", [
  HookProblemSceneSchema,
  KineticTitleSceneSchema,
  PillarsSceneSchema,
  PipelineFlowSceneSchema,
  CodeDiffSceneSchema,
  ComparisonTableSceneSchema,
  SummaryCtaSceneSchema,
]);

export const ReelScriptSchema = z.object({
  id: z.string(),
  topic: z.string(),
  pillar: z.string(),
  format: z.string(),
  language: z.string().default("Hinglish"),
  caption: z.string(),
  hashtags: z.array(z.string()).default([]),
  audioSrc: z.string().optional(),
  voiceoverSrc: z.string().optional(),
  scenes: z.array(ReelSceneSchema).min(3).max(8),
});

export type ReelScript = z.infer<typeof ReelScriptSchema>;
export type ReelScene = z.infer<typeof ReelSceneSchema>;
export type WordTimestamp = z.infer<typeof WordTimestampSchema>;
