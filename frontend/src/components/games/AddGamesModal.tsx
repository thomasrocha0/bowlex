import { useEffect, useState } from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Button } from "../Button";
import { Modal } from "../Modal";
import { parseGameInput } from "../../lib/frameNotation";
import { DEFAULT_GAME_COUNT, MAX_GAMES_PER_SERIES } from "../../lib/gamesConfig";
import { useCreateSeriesWithGames } from "../../hooks/games/useCreateSeriesWithGames";
import { useAskForLeaves } from "../../hooks/settings/useUserSettings";
import { useScreenSize } from "../../hooks/useScreenSize";
import { findFirstInvalidLeave } from "../../lib/pinLeaves";
import { GameInput } from "./GameInput";
import { styles } from "./AddGamesModalStylings";

interface AddGamesModalProps {
  visible: boolean;
  profileId: string;
  onClose: () => void;
}

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function emptyFrameBoxes(): string[] {
  return ["", "", ""];
}

function emptyGameBoxChars(): string[][] {
  return Array.from({ length: 10 }, emptyFrameBoxes);
}

function emptyGameLeaves(): number[][] {
  return Array.from({ length: 10 }, () => []);
}

function resizeTo<T>(prev: T[], length: number, makeEmpty: () => T): T[] {
  if (prev.length === length) return prev;
  if (prev.length < length) return [...prev, ...Array.from({ length: length - prev.length }, makeEmpty)];
  return prev.slice(0, length);
}

export function AddGamesModal({ visible, profileId, onClose }: AddGamesModalProps) {
  const [gameCount, setGameCount] = useState(DEFAULT_GAME_COUNT);
  const [bowledAtInput, setBowledAtInput] = useState(todayIsoDate);
  const [isDateTouched, setIsDateTouched] = useState(false);
  const [footerHeight, setFooterHeight] = useState(0);
  const [gamesBoxChars, setGamesBoxChars] = useState<string[][][]>(() =>
    Array.from({ length: DEFAULT_GAME_COUNT }, emptyGameBoxChars)
  );
  const [gamesLeaves, setGamesLeaves] = useState<number[][][]>(() =>
    Array.from({ length: DEFAULT_GAME_COUNT }, emptyGameLeaves)
  );
  // undefined = the game follows the user's "ask for pin leaves" preference
  const [trackLeavesOverrides, setTrackLeavesOverrides] = useState<(boolean | undefined)[]>([]);
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const askForLeaves = useAskForLeaves();
  const isMobile = useScreenSize() === "mobile";
  const createSeries = useCreateSeriesWithGames();

  const isDateValid = isValidDateString(bowledAtInput);
  const dateError = isDateTouched && !isDateValid ? 'Enter a date as "YYYY-MM-DD".' : undefined;

  // Resize the draft to match the chosen game count, preserving already-typed games.
  useEffect(() => {
    setGamesBoxChars((prev) => resizeTo(prev, gameCount, emptyGameBoxChars));
    setGamesLeaves((prev) => resizeTo(prev, gameCount, emptyGameLeaves));
    setTrackLeavesOverrides((prev) => prev.slice(0, gameCount));
  }, [gameCount]);

  const resetDraft = () => {
    setGameCount(DEFAULT_GAME_COUNT);
    setBowledAtInput(todayIsoDate());
    setIsDateTouched(false);
    setGamesBoxChars(Array.from({ length: DEFAULT_GAME_COUNT }, emptyGameBoxChars));
    setGamesLeaves(Array.from({ length: DEFAULT_GAME_COUNT }, emptyGameLeaves));
    setTrackLeavesOverrides([]);
    setHasAttemptedSubmit(false);
    createSeries.reset();
  };

  const handleChangeBoxChars = (gameIndex: number, frameIndex: number, boxes: string[]) => {
    setGamesBoxChars((prev) =>
      prev.map((game, gi) =>
        gi !== gameIndex ? game : game.map((frame, fi) => (fi !== frameIndex ? frame : boxes))
      )
    );
  };

  const handleChangeLeave = (gameIndex: number, frameIndex: number, leave: number[]) => {
    setGamesLeaves((prev) =>
      prev.map((game, gi) =>
        gi !== gameIndex ? game : game.map((frame, fi) => (fi !== frameIndex ? frame : leave))
      )
    );
  };

  const handleChangeTrackLeaves = (gameIndex: number, value: boolean) => {
    setTrackLeavesOverrides((prev) => {
      const next = [...prev];
      next[gameIndex] = value;
      return next;
    });
  };

  const trackLeavesByGame = gamesBoxChars.map((_, gi) => trackLeavesOverrides[gi] ?? askForLeaves);
  const parsedGames = gamesBoxChars.map((boxChars) => parseGameInput(boxChars));
  const firstInvalidLeave = findFirstInvalidLeave(
    parsedGames.map((game, gi) => ({
      frames: game.runningFrames,
      leaves: gamesLeaves[gi] ?? emptyGameLeaves(),
      trackLeaves: trackLeavesByGame[gi],
    }))
  );
  const leaveError = hasAttemptedSubmit ? firstInvalidLeave : null;
  const allGamesComplete = parsedGames.length > 0 && parsedGames.every((game) => game.isComplete);
  const canSubmit = allGamesComplete && isDateValid && Boolean(profileId) && !createSeries.isPending;

  const handleSubmit = () => {
    setIsDateTouched(true);
    setHasAttemptedSubmit(true);
    if (!canSubmit || firstInvalidLeave) return;

    createSeries.mutate(
      {
        profileId,
        bowledAt: new Date(bowledAtInput).toISOString(),
        games: parsedGames.map((game, gi) =>
          game.runningFrames.map((rolls, fi) => ({
            rolls,
            leave: trackLeavesByGame[gi] ? gamesLeaves[gi][fi] : null,
          }))
        ),
      },
      {
        onSuccess: () => {
          resetDraft();
          onClose();
        },
      }
    );
  };

  return (
    <Modal visible={visible} onClose={onClose} title="Add Games" cardStyle={styles.card} floating={!isMobile}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: footerHeight + 16 }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.fieldsRow}>
          <View style={styles.field}>
            <Text style={styles.label}>Games in this series</Text>
            <View style={styles.stepper}>
              <TouchableOpacity onPress={() => setGameCount((c) => Math.max(1, c - 1))} hitSlop={8}>
                <Text style={styles.stepperButton}>−</Text>
              </TouchableOpacity>
              <Text style={styles.stepperCount}>{gameCount}</Text>
              <TouchableOpacity onPress={() => setGameCount((c) => Math.min(MAX_GAMES_PER_SERIES, c + 1))} hitSlop={8}>
                <Text style={styles.stepperButton}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={[styles.field, styles.dateField]}>
            <Text style={styles.label}>Date</Text>
            <TextInput
              style={[styles.dateInput, dateError && styles.dateInputError]}
              value={bowledAtInput}
              onChangeText={setBowledAtInput}
              onBlur={() => setIsDateTouched(true)}
              placeholder="YYYY-MM-DD"
              autoCapitalize="none"
              autoCorrect={false}
            />
            {dateError && <Text style={styles.error}>{dateError}</Text>}
          </View>
        </View>

        {gamesBoxChars.map((boxChars, gameIndex) => (
          <GameInput
            key={gameIndex}
            gameNumber={gameIndex + 1}
            boxChars={boxChars}
            onChangeBoxChars={(frameIndex, boxes) => handleChangeBoxChars(gameIndex, frameIndex, boxes)}
            trackLeaves={trackLeavesByGame[gameIndex]}
            onChangeTrackLeaves={(value) => handleChangeTrackLeaves(gameIndex, value)}
            leaves={gamesLeaves[gameIndex] ?? emptyGameLeaves()}
            onChangeLeave={(frameIndex, leave) => handleChangeLeave(gameIndex, frameIndex, leave)}
            highlightedFrameIndex={leaveError?.gameIndex === gameIndex ? leaveError.frameIndex : undefined}
          />
        ))}

        {leaveError && (
          <Text style={styles.error}>
            {`Game ${leaveError.gameIndex + 1}, frame ${leaveError.frameIndex + 1}: select the pins left standing after the first roll.`}
          </Text>
        )}
        {createSeries.isError && <Text style={styles.error}>{createSeries.error.message}</Text>}
      </ScrollView>

      <View style={styles.footer} onLayout={(e) => setFooterHeight(e.nativeEvent.layout.height)}>
        <Button
          label="Submit"
          onPress={handleSubmit}
          disabled={!canSubmit}
          loading={createSeries.isPending}
          style={styles.submitButton}
        />
      </View>
    </Modal>
  );
}
