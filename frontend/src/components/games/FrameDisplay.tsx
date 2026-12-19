import { Fragment, useMemo } from "react";
import { Text, View } from "react-native";
import { createFrameStyles, getNaturalFrameWidth } from "./FrameDisplayStylings";

interface FrameDisplayProps {
  frameNumber: number;
  rolls: number[];
  scale: number;
  frameScore?: number | null;
  /** Shown in roll slots not thrown yet. Defaults to "-" for finished frames. */
  emptyRoll?: string;
}

const PINS = 10;
const FRAMES_PER_GAME = 10;

/**
 * Inverse of the scan in frameNotation.ts's parseFrameInput -- turns
 * already-validated numeric rolls back into notation characters for
 * read-only display.
 * */
function formatRolls(frameNumber: number, rolls: number[], emptyRoll: string): string[] {
  const targetLength = frameNumber === FRAMES_PER_GAME ? 3 : 2;
  const chars: string[] = [];
  let pinsRemaining = PINS;
  let isFirstBall = true;

  for (const roll of rolls) {
    if (isFirstBall && roll === PINS) {
      chars.push("X");
    } else if (!isFirstBall && roll === pinsRemaining) {
      chars.push("/");
      pinsRemaining = PINS;
      isFirstBall = true;
    } else {
      chars.push(roll === 0 ? "-" : String(roll));
      if (isFirstBall) {
        pinsRemaining -= roll;
        isFirstBall = false;
      } else {
        pinsRemaining = PINS;
        isFirstBall = true;
      }
    }
  }

  while (chars.length < targetLength) chars.push(emptyRoll);

  return chars;
}

export function FrameDisplay({ frameNumber, rolls, scale, frameScore, emptyRoll = "-" }: FrameDisplayProps) {
  const chars = formatRolls(frameNumber, rolls, emptyRoll);
  const styles = useMemo(() => createFrameStyles(scale), [scale]);
  // Fixed to the frame's share of the screen width (see getFrameScale), 10th frame wider for its third roll.
  const width = getNaturalFrameWidth(frameNumber === FRAMES_PER_GAME ? 3 : 2) * scale;
  return (
    <View style={[styles.container, { width }]}>
      <Text style={styles.frameNumber}>{frameNumber}</Text>
      <View style={styles.rollsRow}>
        {chars.map((char, index) => (
          <Fragment key={index}>
            {index > 0 && <View style={styles.rollDelimiter} />}
            <Text style={styles.roll}>{char}</Text>
          </Fragment>
        ))}
      </View>
      <Text style={styles.score} numberOfLines={1}>
        {frameScore ?? ""}
      </Text>
    </View>
  );
}
