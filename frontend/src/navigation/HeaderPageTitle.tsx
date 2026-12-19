import { useTheme } from "@react-navigation/native";
import { Platform, Text } from "react-native";
import { styles } from "./HeaderTabBarStylings";

/** The page title, rendered in the header's right slot on desktop (the tabs take the left). */
export function HeaderPageTitle({ title }: { title: string }) {
  const { colors, fonts } = useTheme();
  // Same font weight choice as React Navigation's default header title.
  const font = Platform.select({ ios: fonts.bold, default: fonts.medium });
  return (
    <Text role="heading" numberOfLines={1} style={[font, styles.pageTitle, { color: colors.text }]}>
      {title}
    </Text>
  );
}
