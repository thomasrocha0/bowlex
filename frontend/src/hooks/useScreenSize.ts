import { useWindowDimensions } from "react-native";

/** Window widths where the layout changes. Shared so every screen switches at the same points. */
export const BREAKPOINTS = {
  /** At or above this width: tablet. Below it: mobile. */
  tablet: 600,
  /** At or above this width: desktop. */
  desktop: 1024,
} as const;

export type ScreenSize = "mobile" | "tablet" | "desktop";

export function getScreenSize(width: number): ScreenSize {
  if (width >= BREAKPOINTS.desktop) return "desktop";
  if (width >= BREAKPOINTS.tablet) return "tablet";
  return "mobile";
}

/** The current screen size bucket; re-renders when the window crosses a breakpoint. */
export function useScreenSize(): ScreenSize {
  const { width } = useWindowDimensions();
  return getScreenSize(width);
}
