import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";

export const inter = loadInter("normal", {
  weights: ["400", "500", "600", "700", "800", "900"],
  subsets: ["latin"],
});

export const mono = loadJetBrainsMono("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

export const COLORS = {
  bg: "#06080F",
  bgElevated: "rgba(15, 21, 36, 0.78)",
  card: "rgba(14, 19, 34, 0.82)",
  border: "rgba(148, 163, 184, 0.16)",
  borderBright: "rgba(34, 211, 238, 0.35)",
  text: "#F8FAFC",
  textMuted: "#94A3B8",
  textDim: "#64748B",
  cyan: "#22D3EE",
  indigo: "#818CF8",
  emerald: "#34D399",
  amber: "#FBBF24",
  rose: "#FB7185",
} as const;

export const SAFE = {
  x: 80,
  top: 120,
  bottom: 120,
} as const;
