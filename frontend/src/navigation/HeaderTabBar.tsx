import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { HEADER_TAB_ICON_SIZE, headerTabBarColors, styles } from "./HeaderTabBarStylings";
import type { MainTabParamList } from "./types";

export interface HeaderTab {
  name: keyof MainTabParamList;
  title: string;
  renderIcon: (props: { color: string; size: number }) => ReactNode;
}

interface HeaderTabBarProps {
  tabs: HeaderTab[];
  activeTab: keyof MainTabParamList;
  onSelect: (name: keyof MainTabParamList) => void;
}

/** The main tabs as a row of icon + label buttons, shown in the header on desktop instead of the bottom tab bar. */
export function HeaderTabBar({ tabs, activeTab, onSelect }: HeaderTabBarProps) {
  return (
    <View style={styles.container} role="tablist">
      {tabs.map((tab) => {
        const isActive = tab.name === activeTab;
        const color = isActive ? headerTabBarColors.active : headerTabBarColors.inactive;
        return (
          <Pressable
            key={tab.name}
            style={styles.tab}
            role="tab"
            accessibilityState={{ selected: isActive }}
            onPress={() => onSelect(tab.name)}
          >
            {tab.renderIcon({ color, size: HEADER_TAB_ICON_SIZE })}
            <Text style={[styles.label, { color }]}>{tab.title}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
