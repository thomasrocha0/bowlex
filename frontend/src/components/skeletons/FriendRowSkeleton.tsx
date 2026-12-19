import { View } from "react-native";
import { Skeleton } from "./Skeleton";
import { styles } from "./FriendRowSkeletonStylings";

/** Placeholder shown in place of FriendRow while its data is still loading. */
export function FriendRowSkeleton() {
  return (
    <View style={styles.row}>
      <Skeleton width={'100%'} height={40} />
    </View>
  );
}
