import { Text, TouchableOpacity } from "react-native";
import type { ProfileRow } from "../../types";
import { styles } from "./FriendRowStylings";

interface FriendRowProps {
  profile: ProfileRow;
  /** Injected by the parent -- this component owns no click behavior of its own. */
  onPress: () => void;
}

/** Presentational only. What happens on tap is entirely up to the caller. */
export function FriendRow({ profile, onPress }: FriendRowProps) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress}>
      <Text style={styles.username}>{profile.username}</Text>
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  );
}
