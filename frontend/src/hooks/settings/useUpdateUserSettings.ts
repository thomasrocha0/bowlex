import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../../lib/supabase";
import type { UserSettings } from "../../types";
import { DEFAULT_USER_SETTINGS, userSettingsQueryKey } from "./useUserSettings";

export function useUpdateUserSettings(profileId: string) {
  const queryClient = useQueryClient();
  const queryKey = userSettingsQueryKey(profileId);

  return useMutation({
    mutationFn: async (changes: Partial<UserSettings>) => {
      const { error } = await supabase
        .from("user_settings")
        .upsert({ profile_id: profileId, ...changes, updated_at: new Date().toISOString() }, { onConflict: "profile_id" });

      if (error) throw error;
    },
    onMutate: async (changes) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<UserSettings>(queryKey);
      queryClient.setQueryData<UserSettings>(queryKey, { ...DEFAULT_USER_SETTINGS, ...previous, ...changes });
      return { previous };
    },
    onError: (_error, _changes, context) => {
      queryClient.setQueryData(queryKey, context?.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });
}
