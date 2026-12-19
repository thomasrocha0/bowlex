import type { ReactNode } from "react";
import { useWindowDimensions, View } from "react-native";
import { BREAKPOINTS } from "../hooks/useScreenSize";
import { styles } from "./ScreenLayoutStylings";

interface ScreenLayoutProps {
  children: ReactNode;
}

export function ScreenLayout({ children }: ScreenLayoutProps) {
  const { width } = useWindowDimensions();
  return <View style={[styles.container, width > BREAKPOINTS.desktop && styles.wide]}>{children}</View>;
}
