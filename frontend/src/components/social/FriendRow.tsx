import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { ProfileRow } from "../../types";
import { CHEVRON_GAP, CHEVRON_RIGHT_PADDING, CHEVRON_SIZE_RATIO, friendRowColors, styles } from "./FriendRowStylings";

interface FriendRowProps {
  profile: ProfileRow;
  /** Injected by the parent -- this component owns no click behavior of its own. */
  onPress: () => void;
}

/** Presentational only. What happens on tap is entirely up to the caller. */
export function FriendRow({ profile, onPress }: FriendRowProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [rowHeight, setRowHeight] = useState(0);
  const chevronSize = rowHeight * CHEVRON_SIZE_RATIO;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.row,
        { paddingRight: CHEVRON_RIGHT_PADDING + chevronSize + CHEVRON_GAP },
        isHovered && styles.rowHovered,
        pressed && styles.rowPressed,
      ]}
      onPress={onPress}
      onHoverIn={() => setIsHovered(true)}
      onHoverOut={() => setIsHovered(false)}
      onLayout={(event) => setRowHeight(event.nativeEvent.layout.height)}
    >
      <Text style={styles.username}>{profile.username}</Text>
      {/* Absolutely positioned: the chevron is sized from the row's height, so it must not affect that height. */}
      {rowHeight > 0 && (
        <View style={styles.chevronContainer} pointerEvents="none">
          <Ionicons name="chevron-forward" size={chevronSize} color={friendRowColors.chevron} />
        </View>
      )}
    </Pressable>
  );
}
