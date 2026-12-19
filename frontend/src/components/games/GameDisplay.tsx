import { View } from "react-native";
import { calculateFrameScores } from "../../lib/scoring";
import { FrameDisplay } from "./FrameDisplay";
import { FRAME_LAYOUT } from "./FrameDisplayStylings";
import { styles } from "./GameDisplayStylings";

interface GameDisplayProps {
  /** 10 frames, sorted by frame_number, already-numeric rolls. */
  frames: number[][];
  scale?: number;
}

/**
 * Deliberately doesn't render the total score or a date -- those are
 * separate table-row cells (the games table shows scorecard, score, and
 * date as three independently-sourced pieces of data, not bundled here).
 */
export function GameDisplay({ frames, scale = 1 }: GameDisplayProps) {
  const frameScores = calculateFrameScores(frames);

  return (
    <View>
      <View style={[styles.framesRow, { gap: FRAME_LAYOUT.frameGap * scale }]}>
        {frames.map((rolls, index) => (
          <FrameDisplay
            key={index}
            frameNumber={index + 1}
            rolls={rolls}
            scale={scale}
            frameScore={frameScores[index]}
          />
        ))}
      </View>
    </View>
  );
}
