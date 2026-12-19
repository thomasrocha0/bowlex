import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { AddGamesModal } from "../../components/games/AddGamesModal";
import { GamesTable } from "../../components/games/GamesTable";
import { LiveGameModal } from "../../components/games/LiveGameModal";
import { useGames } from "../../hooks/games/useGames";
import { useSession } from "../../hooks/auth/useSession";
import type { GamesSortOption } from "../../lib/gamesSort";
import { useGamesStore } from "../../store/useGamesStore";
import { styles, gamesListScreenColors } from "./GamesListScreenStylings";

export function GamesListScreen() {
  const { session } = useSession();
  const profileId = session?.user.id ?? "";
  const { data: fetchedGames, isLoading } = useGames(profileId);

  const games = useGamesStore((state) => state.games);
  const setGames = useGamesStore((state) => state.setGames);

  useEffect(() => {
    if (fetchedGames) setGames(fetchedGames);
  }, [fetchedGames, setGames]);

  const [modalVisible, setModalVisible] = useState(false);
  const [liveModalVisible, setLiveModalVisible] = useState(false);
  const [sort, setSort] = useState<GamesSortOption>("mostRecent");

  return (
    <View style={styles.container}>
      {isLoading ? (
        <ActivityIndicator style={styles.loading} color={gamesListScreenColors.loadingIndicator} />
      ) : (
        <GamesTable
          games={games}
          sort={sort}
          onSortChange={setSort}
          onAddGames={() => setModalVisible(true)}
          onLiveGame={() => setLiveModalVisible(true)}
        />
      )}

      <AddGamesModal visible={modalVisible} profileId={profileId} onClose={() => setModalVisible(false)} />
      <LiveGameModal visible={liveModalVisible} profileId={profileId} onClose={() => setLiveModalVisible(false)} />
    </View>
  );
}
