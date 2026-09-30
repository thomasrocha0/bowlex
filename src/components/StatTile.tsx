import { Text, View } from "react-native";
import { styles } from "./StatTileStylings";

interface StatTileProps {
  /** The headline value, e.g. "185" or "72%". Fits ~5 characters without wrapping. */
  value: string;
  /** A short description of the value. Wraps up to two lines. */
  label: string;
}

export function StatTile({ value, label }: StatTileProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.value} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}
