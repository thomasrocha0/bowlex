import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, TouchableOpacity, useWindowDimensions, View } from "react-native";
import { calculateGameScore } from "../../lib/scoring";
import { sortedRolls } from "../../lib/stats";
import { sortGames, type GamesSortOption } from "../../lib/gamesSort";
import type { GameWithFrames } from "../../types";
import { Button } from "../Button";
import { GameDisplay } from "./GameDisplay";
import { getFrameScale } from "./FrameDisplayStylings";
import { useScreenSize } from "../../hooks/useScreenSize";
import { createGameMetaStyles, styles } from "./GamesTableStylings";

const SORT_OPTIONS: { value: GamesSortOption; label: string }[] = [
  { value: "mostRecent", label: "Most Recent" },
  { value: "leastRecent", label: "Least Recent" },
  { value: "highScore", label: "High Score" },
  { value: "lowScore", label: "Low Score" },
];


interface GamesTableProps {
  games: GameWithFrames[];
  sort: GamesSortOption;
  onSortChange: (sort: GamesSortOption) => void;
  onAddGames: () => void;
  onLiveGame: () => void;
}

export function GamesTable({ games, sort, onSortChange, onAddGames, onLiveGame }: GamesTableProps) {
  const [isSortOpen, setIsSortOpen] = useState(false);
  const { width } = useWindowDimensions();
  const screenSize = useScreenSize();
  const isMobile = screenSize === "mobile";
  // On mobile, score and date move to their own row under the frames.
  const isStacked = isMobile;
  const frameScale = getFrameScale(width);
  const metaStyles = useMemo(() => createGameMetaStyles(frameScale), [frameScale]);
  const sortedGames = sortGames(games, sort);
  const selectedOption = SORT_OPTIONS.find((option) => option.value === sort);

  const handleSelect = (value: GamesSortOption) => {
    onSortChange(value);
    setIsSortOpen(false);
  };

  return (
    <View style={[styles.container, isMobile && styles.containerMobile, screenSize === "tablet" && styles.containerTablet]}>
      <View style={styles.sortRow}>
        <TouchableOpacity style={styles.sortTrigger} onPress={() => setIsSortOpen((open) => !open)}>
          <Text style={styles.sortTriggerLabel}>{selectedOption?.label}</Text>
          <Text style={styles.sortTriggerChevron}>{isSortOpen ? "▲" : "▼"}</Text>
        </TouchableOpacity>
        <View style={styles.actions}>
          <Button label="Add Previous" variant="secondary" size="small" onPress={onAddGames} />
          <Button label="Live Game" size="small" onPress={onLiveGame} />
        </View>
      </View>

      {isSortOpen && (
        <>
          <Pressable style={styles.sortBackdrop} onPress={() => setIsSortOpen(false)} />
          <View style={styles.sortMenu}>
            {SORT_OPTIONS.map((option) => (
              <TouchableOpacity key={option.value} style={styles.sortMenuItem} onPress={() => handleSelect(option.value)}>
                <Text style={[styles.sortMenuItemLabel, sort === option.value && styles.sortMenuItemLabelActive]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
        {sortedGames.length === 0 && <Text style={styles.empty}>No games yet — tap "Live Game" or "Add Previous" to log your first one.</Text>}
        {sortedGames.map((game) => {
          const frames = sortedRolls(game);
          const score = frames.length === 10 ? calculateGameScore(frames) : null;
          const bowledAt = game.series?.bowled_at ?? game.created_at;
          const dateLabel = new Date(bowledAt).toLocaleDateString();

          if (isStacked) {
            return (
              <View key={game.id} style={styles.stackedRow}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.centeredGame}>
                  <GameDisplay frames={frames} scale={frameScale} />
                </ScrollView>
                <View style={styles.stackedMeta}>
                  <Text style={metaStyles.score}>{score ?? "--"}</Text>
                  <Text style={metaStyles.stackedDate}>{dateLabel}</Text>
                </View>
              </View>
            );
          }

          return (
            <View key={game.id} style={styles.row}>
              <View style={metaStyles.rowMeta}>
                <Text style={metaStyles.score}>{score ?? "--"}</Text>
                <Text style={metaStyles.date}>{dateLabel}</Text>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.gameScroll}
                contentContainerStyle={styles.centeredGame}
              >
                <GameDisplay frames={frames} scale={frameScale} />
              </ScrollView>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}
