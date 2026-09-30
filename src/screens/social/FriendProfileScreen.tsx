import { Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../navigation/types";
import { styles } from "./FriendProfileScreenStylings";

type Props = NativeStackScreenProps<RootStackParamList, "FriendProfile">;

export function FriendProfileScreen({ route }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Friend {route.params.profileId}</Text>
    </View>
  );
}
