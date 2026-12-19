import { useState } from "react";
import { Pressable, ScrollView, Text, TouchableOpacity, useWindowDimensions, View } from "react-native";
import { calculateGameScore } from "../../lib/scoring";
import { sortedRolls } from "../../lib/stats";
import { sortGames, type GamesSortOption } from "../../lib/gamesSort";
import type { GameWithFrames } from "../../types";
import { Button } from "../Button";
import { GameDisplay } from "./GameDisplay";
import { styles } from "./GamesTableStylings";

const SORT_OPTIONS: { value: GamesSortOption; label: string }[] = [
  { value: "mostRecent", label: "Most Recent" },
  { value: "leastRecent", label: "Least Recent" },
  { value: "highScore", label: "High Score" },
  { value: "lowScore", label: "Low Score" },
];

/** Below this width, score and date move to their own row under the frames. */
const STACKED_LAYOUT_MAX_WIDTH = 600;

interface GamesTableProps {
  games: GameWithFrames[];
  sort: GamesSortOption;
  onSortChange: (sort: GamesSortOption) => void;
  onAddGames: () => void;
}

export function GamesTable({ games, sort, onSortChange, onAddGames }: GamesTableProps) {
  const [isSortOpen, setIsSortOpen] = useState(false);
  const { width } = useWindowDimensions();
  const isStacked = width < STACKED_LAYOUT_MAX_WIDTH;
  const sortedGames = sortGames(games, sort);
  const selectedOption = SORT_OPTIONS.find((option) => option.value === sort);

  const handleSelect = (value: GamesSortOption) => {
    onSortChange(value);
    setIsSortOpen(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.sortRow}>
        <TouchableOpacity style={styles.sortTrigger} onPress={() => setIsSortOpen((open) => !open)}>
          <Text style={styles.sortTriggerLabel}>{selectedOption?.label}</Text>
          <Text style={styles.sortTriggerChevron}>{isSortOpen ? "▲" : "▼"}</Text>
        </TouchableOpacity>
        <Button label="Add Games" size="small" onPress={onAddGames} />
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
        {sortedGames.length === 0 && <Text style={styles.empty}>No games yet — tap "Add Games" to log your first one.</Text>}
        {sortedGames.map((game) => {
          const frames = sortedRolls(game);
          const score = frames.length === 10 ? calculateGameScore(frames) : null;
          const bowledAt = game.series?.bowled_at ?? game.created_at;
          const dateLabel = new Date(bowledAt).toLocaleDateString();

          if (isStacked) {
            return (
              <View key={game.id} style={styles.stackedRow}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <GameDisplay frames={frames} scale={1} />
                </ScrollView>
                <View style={styles.stackedMeta}>
                  <Text style={styles.score}>{score ?? "--"}</Text>
                  <Text style={styles.stackedDate}>{dateLabel}</Text>
                </View>
              </View>
            );
          }

          return (
            <ScrollView key={game.id} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
              <View style={styles.rowMeta}>
                <Text style={styles.score}>{score ?? "--"}</Text>
                <Text style={styles.date}>{dateLabel}</Text>
              </View>
              <GameDisplay frames={frames} scale={1} />
            </ScrollView>
          );
        })}
      </ScrollView>
    </View>
  );
}
