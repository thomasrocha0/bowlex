import { Text, View } from "react-native";
import { styles } from "./FrameDisplayStylings";

interface FrameDisplayProps {
  frameNumber: number;
  rolls: number[];
  scale: number;
  frameScore?: number | null;
}

const PINS = 10;
const FRAMES_PER_GAME = 10;

/**
 * Inverse of the scan in frameNotation.ts's parseFrameInput -- turns
 * already-validated numeric rolls back into notation characters for
 * read-only display.
 * */
function formatRolls(frameNumber: number, rolls: number[]): string[] {
  const targetLength = frameNumber === FRAMES_PER_GAME ? 3 : 2;
  const chars: string[] = [];
  let pinsRemaining = PINS;

  for (const roll of rolls) {
    if (roll === PINS && pinsRemaining === PINS) {
      chars.push("X");
      pinsRemaining = PINS;
    } else if (pinsRemaining !== PINS && roll === pinsRemaining) {
      chars.push("/");
      pinsRemaining = PINS;
    } else {
      chars.push(roll === 0 ? "-" : String(roll));
      pinsRemaining -= roll;
      if (pinsRemaining === 0) pinsRemaining = PINS;
    }
  }

  while (chars.length < targetLength) chars.push("-");

  return chars;
}

export function FrameDisplay({ frameNumber, rolls, scale, frameScore }: FrameDisplayProps) {
  const chars = formatRolls(frameNumber, rolls);
  return (
    <View style={styles.container}>
      <Text style={styles.frameNumber}>{frameNumber}</Text>
      <View style={styles.boxesRow}>
        {chars.flatMap((char, index) => {
          const box = (
            <View
              key={`box-${index}`}
              style={[styles.box, { width: styles.box.width * scale, height: styles.box.height * scale }]}
            >
              <Text style={[styles.boxText, { fontSize: styles.box.fontSize * scale }]}>{char}</Text>
            </View>
          );

          if (index === 0) return [box];

          const delimiter = (
            <View key={`delimiter-${index}`} style={[styles.delimiter, { height: styles.box.height * scale }]} />
          );

          return [delimiter, box];
        })}
      </View>
      <Text style={[styles.score, { fontSize: styles.box.fontSize * scale }]} numberOfLines={1}>
        {frameScore ?? ""}
      </Text>
    </View>
  );
}
