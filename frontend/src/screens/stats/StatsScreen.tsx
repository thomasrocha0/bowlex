import { useEffect, useMemo, useState } from "react";
import { ScrollView, View } from "react-native";
import { StatTile } from "../../components/StatTile";
import { ScoreHistoryChart } from "../../components/stats/ScoreHistoryChart";
import { SeriesHistoryChart } from "../../components/stats/SeriesHistoryChart";
import { useSession } from "../../hooks/auth/useSession";
import { useGames } from "../../hooks/games/useGames";
import { useGamesStore } from "../../store/useGamesStore";
import { calculateStats, gameStatUnits } from "../../lib/stats";
import { filterGamesByTimeframe, type ScoreHistoryTimeframe } from "../../lib/scoreHistory";
import { groupCompleteGamesBySeries, seriesStatUnits } from "../../lib/series";
import { filterSeriesByTimeframe, type SeriesHistoryTimeframe } from "../../lib/seriesHistory";
import { styles, scrollStyles } from "./StatsScreenStylings";

export function StatsScreen() {
  const { session } = useSession();
  const profileId = session?.user.id ?? "";
  const { data: fetchedGames } = useGames(profileId);

  const games = useGamesStore((state) => state.games);
  const setGames = useGamesStore((state) => state.setGames);

  useEffect(() => {
    if (fetchedGames) setGames(fetchedGames);
  }, [fetchedGames, setGames]);

  const [timeframe, setTimeframe] = useState<ScoreHistoryTimeframe>("last10");
  const stats = calculateStats(gameStatUnits(filterGamesByTimeframe(games, timeframe)));

  const seriesGroups = useMemo(() => groupCompleteGamesBySeries(games), [games]);
  const [seriesTimeframe, setSeriesTimeframe] = useState<SeriesHistoryTimeframe>("last10");
  const seriesStats = calculateStats(seriesStatUnits(filterSeriesByTimeframe(seriesGroups, seriesTimeframe)));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.tileContainer}>
        <StatTile label="Average Score" value={stats.average.toFixed(1)} />
        <StatTile label="High Score" value={String(stats.high)} />
        <StatTile label="Average Pins" value={stats.averagePins.toFixed(1)} />
        <StatTile label="Strike Rate" value={`${stats.strikePercentage.toFixed(1)}%`} />
        <StatTile label="Spare Rate" value={`${stats.sparePercentage.toFixed(1)}%`} />
        <StatTile label="Open Frame Rate" value={`${stats.openFramePercentage.toFixed(1)}%`} />
      </View>

      <View style={styles.chartContainer}>
        <ScoreHistoryChart games={games} timeframe={timeframe} onTimeframeChange={setTimeframe} />
      </View>

      <View style={styles.tileContainer}>
        <StatTile label="Average Series" value={seriesStats.average.toFixed(1)} />
        <StatTile label="High Series" value={String(seriesStats.high)} />
        <StatTile label="Average Pins" value={seriesStats.averagePins.toFixed(1)} />
        <StatTile label="Strike Rate" value={`${seriesStats.strikePercentage.toFixed(1)}%`} />
        <StatTile label="Spare Rate" value={`${seriesStats.sparePercentage.toFixed(1)}%`} />
        <StatTile label="Open Frame Rate" value={`${seriesStats.openFramePercentage.toFixed(1)}%`} />
      </View>

      <View style={styles.chartContainer}>
        <SeriesHistoryChart
          seriesGroups={seriesGroups}
          timeframe={seriesTimeframe}
          onTimeframeChange={setSeriesTimeframe}
        />
      </View>
    </ScrollView>
  );
}
