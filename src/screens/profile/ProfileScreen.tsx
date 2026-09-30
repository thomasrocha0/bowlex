import { Text, TouchableOpacity, View } from "react-native";
import { useSignOut } from "../../hooks/auth/useSignOut";
import { styles } from "./ProfileScreenStylings";

export function ProfileScreen() {
  const signOut = useSignOut();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      <TouchableOpacity style={styles.button} disabled={signOut.isPending} onPress={() => signOut.mutate()}>
        <Text style={styles.buttonText}>{signOut.isPending ? "Signing out..." : "Sign Out"}</Text>
      </TouchableOpacity>
    </View>
  );
}
