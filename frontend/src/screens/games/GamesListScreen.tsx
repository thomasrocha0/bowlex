import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { AddGamesModal } from "../../components/games/AddGamesModal";
import { GamesTable } from "../../components/games/GamesTable";
import { useGames } from "../../hooks/games/useGames";
import { useSession } from "../../hooks/auth/useSession";
import { useScreenSize } from "../../hooks/useScreenSize";
import type { GamesSortOption } from "../../lib/gamesSort";
import { useGamesStore } from "../../store/useGamesStore";
import { styles, gamesListScreenColors } from "./GamesListScreenStylings";

export function GamesListScreen() {
  const screenSize = useScreenSize();
  const { session } = useSession();
  const profileId = session?.user.id ?? "";
  const { data: fetchedGames, isLoading } = useGames(profileId);

  const games = useGamesStore((state) => state.games);
  const setGames = useGamesStore((state) => state.setGames);

  useEffect(() => {
    if (fetchedGames) setGames(fetchedGames);
  }, [fetchedGames, setGames]);

  const [modalVisible, setModalVisible] = useState(false);
  const [sort, setSort] = useState<GamesSortOption>("mostRecent");

  return (
    <View
      style={[
        styles.container,
        screenSize === "mobile" && styles.containerMobile,
        screenSize === "desktop" && styles.containerDesktop,
      ]}
    >
      {isLoading ? (
        <ActivityIndicator style={styles.loading} color={gamesListScreenColors.loadingIndicator} />
      ) : (
        <GamesTable games={games} sort={sort} onSortChange={setSort} onAddGames={() => setModalVisible(true)} />
      )}

      <AddGamesModal visible={modalVisible} profileId={profileId} onClose={() => setModalVisible(false)} />
    </View>
  );
}
