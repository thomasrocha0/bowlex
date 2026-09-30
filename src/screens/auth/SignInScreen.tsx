import { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useSignIn } from "../../hooks/auth/useSignIn";
import { getAuthErrorMessage } from "../../lib/auth";
import type { RootStackParamList } from "../../navigation/types";
import { styles } from "./SignInScreenStylings";

type Props = NativeStackScreenProps<RootStackParamList, "SignIn">;

export function SignInScreen({ navigation }: Props) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const signIn = useSignIn();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign In</Text>

      <TextInput
        style={styles.input}
        placeholder="Username"
        autoCapitalize="none"
        autoCorrect={false}
        value={username}
        onChangeText={setUsername}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {signIn.isError && <Text style={styles.error}>{getAuthErrorMessage(signIn.error)}</Text>}

      <TouchableOpacity
        style={styles.button}
        disabled={signIn.isPending}
        onPress={() => signIn.mutate({ username, password })}
      >
        <Text style={styles.buttonText}>{signIn.isPending ? "Signing in..." : "Sign In"}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("SignUp")}>
        <Text style={styles.link}>Don't have an account? Sign up</Text>
      </TouchableOpacity>
    </View>
  );
}
