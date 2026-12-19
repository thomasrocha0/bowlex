import type { ReactNode } from "react";
import { View } from "react-native";
import { useScreenSize } from "../hooks/useScreenSize";
import { styles } from "./ScreenLayoutStylings";

interface ScreenLayoutProps {
  children: ReactNode;
}

export function ScreenLayout({ children }: ScreenLayoutProps) {
  const isDesktop = useScreenSize() === "desktop";
  return <View style={[styles.container, isDesktop && styles.wide]}>{children}</View>;
}
