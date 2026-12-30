export const appName = "FitHub";
export const colors = {
  background: "#101418",
  surface: "#1B2229",
  text: "#F4F7FA",
  muted: "#B8C4CF",
  accent: "#70E1B5",
  onAccent: "#10221B",
  focus: "#91C7FF",
  warning: "#FFD280",
  danger: "#FF9C98",
  border: "#758795",
} as const;
export const space = [4, 8, 12, 16, 24, 32, 48] as const;
export const radius = { panel: 12, control: 8 } as const;
export const touchTarget = 48;
export const type = {
  title: { fontSize: 28, lineHeight: 34 },
  section: { fontSize: 20, lineHeight: 26 },
  body: { fontSize: 16, lineHeight: 24 },
  caption: { fontSize: 14, lineHeight: 20 },
} as const;
