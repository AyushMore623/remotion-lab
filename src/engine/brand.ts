import brandJson from "../../config/brand.json";
import { inter, mono } from "../theme";

export const BRAND = {
  ...brandJson,
  fonts: {
    headline: inter.fontFamily,
    mono: mono.fontFamily,
  },
} as const;

export type AccentToken = "primary" | "secondary" | "success" | "warning" | "danger";

export function resolveAccent(token: AccentToken = "primary"): string {
  return BRAND.colors[token];
}
