import { DefaultTheme, NavigationContainer, type Theme } from "@react-navigation/native";
import { Palette } from "../components/Palette";
import { ScreenLayout } from "../components/ScreenLayout";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SignInScreen } from "../screens/auth/SignInScreen";
import { SignUpScreen } from "../screens/auth/SignUpScreen";
import { GameDetailScreen } from "../screens/games/GameDetailScreen";
import { FriendProfileScreen } from "../screens/social/FriendProfileScreen";
import { useSession } from "../hooks/auth/useSession";
import { MainTabNavigator } from "./MainTabNavigator";
import type { RootStackParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();

/** Brand colors for the tab bar and headers (otherwise React Navigation's default blue). */
const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: Palette["yale-blue"], notification: Palette["ruby-red"] },
};

export function RootNavigator() {
  const { session, loading } = useSession();

  if (loading) return null;

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        screenLayout={({ route, children }) =>
          route.name === "Main" ? children : <ScreenLayout>{children}</ScreenLayout>
        }
      >
        {session ? (
          <>
            <Stack.Screen name="Main" component={MainTabNavigator} options={{ headerShown: false }} />
            <Stack.Screen name="GameDetail" component={GameDetailScreen} options={{ title: "Game" }} />
            <Stack.Screen name="FriendProfile" component={FriendProfileScreen} options={{ title: "Friend" }} />
          </>
        ) : (
          <>
            <Stack.Screen name="SignIn" component={SignInScreen} options={{ headerShown: false }} />
            <Stack.Screen name="SignUp" component={SignUpScreen} options={{ headerShown: false }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
