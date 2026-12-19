import { useQuery } from "@tanstack/react-query";
import { supabase } from "../../lib/supabase";
import { useSession } from "../auth/useSession";
import type { UserSettings } from "../../types";

// Used until the user saves a setting for the first time (no row exists yet) and while loading.
export const DEFAULT_USER_SETTINGS: UserSettings = {
  ask_for_leaves: false,
};

export const userSettingsQueryKey = (profileId: string) => ["userSettings", profileId];

export function useUserSettings() {
  const { session } = useSession();
  const profileId = session?.user.id ?? "";

  const query = useQuery({
    queryKey: userSettingsQueryKey(profileId),
    queryFn: async (): Promise<UserSettings> => {
      const { data, error } = await supabase
        .from("user_settings")
        .select("ask_for_leaves")
        .eq("profile_id", profileId)
        .maybeSingle();

      if (error) throw error;
      return { ...DEFAULT_USER_SETTINGS, ...data };
    },
    enabled: Boolean(profileId),
  });

  return { ...query, settings: query.data ?? DEFAULT_USER_SETTINGS, profileId };
}

export function useAskForLeaves() {
  return useUserSettings().settings.ask_for_leaves;
}
