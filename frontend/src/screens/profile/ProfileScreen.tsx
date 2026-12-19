import { Switch, Text, TouchableOpacity, View } from "react-native";
import { useSignOut } from "../../hooks/auth/useSignOut";
import { useUserSettings } from "../../hooks/settings/useUserSettings";
import { useUpdateUserSettings } from "../../hooks/settings/useUpdateUserSettings";
import { Palette } from "../../components/Palette";
import { styles } from "./ProfileScreenStylings";

export function ProfileScreen() {
  const signOut = useSignOut();
  const { settings, profileId, isLoading } = useUserSettings();
  const updateSettings = useUpdateUserSettings(profileId);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>Automatically ask for pin leaves</Text>
        <Switch
          value={settings.ask_for_leaves}
          disabled={isLoading || !profileId}
          onValueChange={(value) => updateSettings.mutate({ ask_for_leaves: value })}
          trackColor={{ false: Palette["grey-300"], true: Palette.teal }}
          thumbColor={Palette.white}
          {...({ activeThumbColor: Palette.white } as object)}
          accessibilityLabel="Automatically ask for pin leaves"
        />
      </View>
      {updateSettings.isError && <Text style={styles.errorText}>Couldn't save setting. Try again.</Text>}
      <TouchableOpacity style={styles.button} disabled={signOut.isPending} onPress={() => signOut.mutate()}>
        <Text style={styles.buttonText}>{signOut.isPending ? "Signing out..." : "Sign Out"}</Text>
      </TouchableOpacity>
    </View>
  );
}
