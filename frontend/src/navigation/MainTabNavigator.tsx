import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BowlingIcon } from "../components/icons/BowlingIcon";
import { useScreenSize } from "../hooks/useScreenSize";
import { StatsScreen } from "../screens/stats/StatsScreen";
import { GamesListScreen } from "../screens/games/GamesListScreen";
import { FriendsScreen } from "../screens/social/FriendsScreen";
import { ProfileScreen } from "../screens/profile/ProfileScreen";
import { HeaderPageTitle } from "./HeaderPageTitle";
import { HeaderTabBar, type HeaderTab } from "./HeaderTabBar";
import type { MainTabParamList } from "./types";

const Tab = createBottomTabNavigator<MainTabParamList>();

/** The main tabs, shared by the bottom tab bar (mobile/tablet) and the header tabs (desktop). */
const TABS: HeaderTab[] = [
  {
    name: "Stats",
    title: "Stats",
    renderIcon: ({ color, size }) => <Ionicons name="stats-chart" color={color} size={size} />,
  },
  {
    name: "GamesList",
    title: "Games",
    renderIcon: ({ color, size }) => <BowlingIcon color={color} size={size} />,
  },
  {
    name: "Friends",
    title: "Friends",
    renderIcon: ({ color, size }) => <Ionicons name="people" color={color} size={size} />,
  },
  {
    name: "Profile",
    title: "Profile",
    renderIcon: ({ color, size }) => <Ionicons name="person-circle" color={color} size={size} />,
  },
];

function getTab(name: keyof MainTabParamList): HeaderTab {
  const tab = TABS.find((t) => t.name === name);
  if (!tab) throw new Error(`No tab config for route "${name}"`);
  return tab;
}

/**
 * Height of the icon + label area, before the safe-area inset and extra padding.
 * React Navigation's default (49) is too short: each tab item needs 5px padding
 * top and bottom, a 28px icon box and a ~13-15px label, so labels got clipped.
 * 58 fits that with room for slightly larger system fonts.
 */
const TAB_BAR_CONTENT_HEIGHT = 58;
/** Extra space below the tab icons and labels. */
const EXTRA_BOTTOM_PADDING = 8;

export function MainTabNavigator() {
  const insets = useSafeAreaInsets();
  const isDesktop = useScreenSize() === "desktop";

  return (
    <Tab.Navigator
      screenOptions={({ route, navigation }) => ({
        title: getTab(route.name).title,
        tabBarIcon: getTab(route.name).renderIcon,
        // On desktop the bottom bar is hidden and the header row holds the tabs on
        // the left and the page title on the right. `title` stays set so web still
        // gets a document title; only the default title slot is emptied.
        ...(isDesktop && {
          headerLeft: () => (
            <HeaderTabBar tabs={TABS} activeTab={route.name} onSelect={(name) => navigation.navigate(name)} />
          ),
          headerTitle: () => null,
          headerRight: () => <HeaderPageTitle title={getTab(route.name).title} />,
        }),
        tabBarStyle: isDesktop
          ? { display: "none" }
          : {
              // Setting either value replaces React Navigation's own, so both include
              // the safe-area inset (e.g. the iPhone home indicator) plus the extra padding.
              height: TAB_BAR_CONTENT_HEIGHT + insets.bottom + EXTRA_BOTTOM_PADDING,
              paddingBottom: insets.bottom + EXTRA_BOTTOM_PADDING,
            },
      })}
    >
      <Tab.Screen name="Stats" component={StatsScreen} />
      <Tab.Screen name="GamesList" component={GamesListScreen} />
      <Tab.Screen name="Friends" component={FriendsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
