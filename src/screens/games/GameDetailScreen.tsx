import { Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../navigation/types";
import { styles } from "./GameDetailScreenStylings";

type Props = NativeStackScreenProps<RootStackParamList, "GameDetail">;

export function GameDetailScreen({ route }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Game {route.params.gameId}</Text>
    </View>
  );
}
