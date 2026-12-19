import { useRef, type ComponentRef } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";
import { parseFrameInput, parseGameInput } from "../../lib/frameNotation";
import { calculateFrameScores, calculateGameScore } from "../../lib/scoring";
import { InfoPopover } from "../InfoPopover";
import { Toggle } from "../Toggle";
import { FrameInput } from "./FrameInput";
import { styles } from "./GameInputStylings";

interface GameInputProps {
  gameNumber: number;
  /** 10 frames, each a fixed length-3 array of raw characters (unused slots are ""). */
  boxChars: string[][];
  onChangeBoxChars: (frameIndex: number, boxes: string[]) => void;
  trackLeaves: boolean;
  onChangeTrackLeaves: (value: boolean) => void;
  /** 10 entries, each a bitmask of the pins left standing after that frame's first roll. */
  leaves: number[];
  onChangeLeave: (frameIndex: number, leave: number) => void;
  /** Frame to outline as the first bad leave, if any. */
  highlightedFrameIndex?: number;
}

/**
 * Owns no submit/validity state itself -- the parent modal calls
 * parseGameInput(boxChars).isComplete directly, so there's one source of
 * truth for "is this game done" rather than two components disagreeing.
 *
 * Every keystroke re-validates each frame; only the leading run of complete
 * frames (parsed.runningFrames) is scored, and frames past the one currently
 * being entered stay locked, so the running game only ever grows in order.
 */
export function GameInput({
  gameNumber,
  boxChars,
  onChangeBoxChars,
  trackLeaves,
  onChangeTrackLeaves,
  leaves,
  onChangeLeave,
  highlightedFrameIndex,
}: GameInputProps) {
  const parsed = parseGameInput(boxChars);
  const frameScores = calculateFrameScores(parsed.runningFrames);
  const totalScore = calculateGameScore(parsed.runningFrames);
  const hasScore = frameScores.some((score) => score !== null);

  // Why the game is currently invalid, one line per bad frame -- drives the
  // info button next to the title, which only exists while this is non-empty.
  const errorMessages = parsed.frames.flatMap((frame, index) =>
    frame.status === "invalid" && frame.error ? [`Frame ${index + 1}: ${frame.error}`] : []
  );

  // Flat ref table (per frame, per box) so typing a box can move focus into
  // the next frame, not just the next box of the same frame.
  const inputRefs = useRef<Array<Array<ComponentRef<typeof TextInput> | null>>>([]);

  const focusBox = (frameIndex: number, boxIndex: number) => {
    // iOS silently drops a .focus() call made synchronously within the same
    // tick as the onChangeText that triggered it (still mid-blur of the
    // current input); deferring a tick makes the same call work there too.
    setTimeout(() => {
      inputRefs.current[frameIndex]?.[boxIndex]?.focus();
    }, 0);
  };

  const handleChangeBox = (frameIndex: number, boxIndex: number, char: string) => {
    const currentBoxes = boxChars[frameIndex];
    const updated = currentBoxes.map((box, i) => {
      if (i < boxIndex) return box;
      if (i === boxIndex) return char;
      return ""; // editing an earlier roll invalidates whatever came after it
    });
    onChangeBoxChars(frameIndex, updated);

    if (char === "") return; // deleting shouldn't move focus

    const { status, expectedBoxCount } = parseFrameInput(frameIndex + 1, updated);
    if (status === "invalid") return; // stay put so the bad roll can be corrected in place
    if (status !== "complete" && boxIndex + 1 < expectedBoxCount) {
      focusBox(frameIndex, boxIndex + 1);
    } else if (frameIndex + 1 < boxChars.length) {
      focusBox(frameIndex + 1, 0);
    }
  };

  // A filled box just clears itself in place; only an already-empty box
  // steps focus back (into the previous frame's last *filled* box if
  // already at the start of the current one -- a frame resolved early,
  // e.g. a strike, still renders a trailing box that's permanently disabled).
  const handleBackspace = (frameIndex: number, boxIndex: number) => {
    const currentBoxes = boxChars[frameIndex];

    if (currentBoxes[boxIndex] !== "") {
      const updated = currentBoxes.map((box, i) => (i < boxIndex ? box : ""));
      onChangeBoxChars(frameIndex, updated);
      return;
    }

    if (boxIndex > 0) {
      focusBox(frameIndex, boxIndex - 1);
    } else if (frameIndex > 0) {
      const prevFrameRollCount = parsed.frames[frameIndex - 1].rolls.length;
      focusBox(frameIndex - 1, Math.max(0, prevFrameRollCount - 1));
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.gameLabel}>Game {gameNumber}</Text>
          {errorMessages.length > 0 && (
            <InfoPopover messages={errorMessages} label={`Why game ${gameNumber} is invalid`} />
          )}
          <View style={styles.trackLeaves}>
            <Text style={styles.trackLeavesLabel}>Track pin leaves</Text>
            <Toggle
              value={trackLeaves}
              onValueChange={onChangeTrackLeaves}
              accessibilityLabel={`Track pin leaves for game ${gameNumber}`}
            />
          </View>
        </View>
        <Text style={styles.totalScore}>{hasScore ? totalScore : "--"}</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.framesRow}>
          {parsed.frames.map((frame, index) => (
            <FrameInput
              key={index}
              frameNumber={index + 1}
              scale={0.8}
              boxes={boxChars[index]}
              frame={{
                status: frame.status,
                expectedBoxCount: frame.expectedBoxCount,
                filledBoxCount: frame.rolls.length,
                error: frame.error,
                frameScore: frameScores[index],
              }}
              disabled={index > parsed.runningFrames.length}
              onChangeBox={(boxIndex, char) => handleChangeBox(index, boxIndex, char)}
              onBackspace={(boxIndex) => handleBackspace(index, boxIndex)}
              registerBoxRef={(boxIndex, el) => {
                inputRefs.current[index] ??= [];
                inputRefs.current[index][boxIndex] = el;
              }}
              leave={trackLeaves ? leaves[index] : undefined}
              onChangeLeave={(next) => onChangeLeave(index, next)}
              highlighted={index === highlightedFrameIndex}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}