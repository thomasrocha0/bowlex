import { useState } from "react";
import { Pressable, View } from "react-native";
import { FrameDisplay } from "./FrameDisplay";
import { FRAME_LAYOUT, getNaturalFrameWidth } from "./FrameDisplayStylings";
import { styles } from "./LiveFramesBarStylings";

const MAX_SCALE = 1.4;
// All 10 frames side by side at scale 1, so the bar can be sized to always fit them.
const FULL_GAME_WIDTH = 9 * getNaturalFrameWidth(2) + getNaturalFrameWidth(3) + 9 * FRAME_LAYOUT.frameGap;

export interface LiveFramesBarFrame {
  frameIndex: number;
  rolls: number[];
  score: number | null;
}

interface LiveFramesBarProps {
  frames: LiveFramesBarFrame[];
  activeFrameIndex: number | null;
  onSelectFrame: (frameIndex: number) => void;
}

/** The game so far; each frame jumps to its roll 1. */
export function LiveFramesBar({ frames, activeFrameIndex, onSelectFrame }: LiveFramesBarProps) {
  const [width, setWidth] = useState(0);
  const scale = Math.min(MAX_SCALE, width / FULL_GAME_WIDTH);

  return (
    <View style={styles.container} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 && (
        <View style={[styles.row, { gap: FRAME_LAYOUT.frameGap * scale }]}>
          {frames.map(({ frameIndex, rolls, score }) => (
            <Pressable
              key={frameIndex}
              role="button"
              aria-label={`Go to frame ${frameIndex + 1}`}
              onPress={() => onSelectFrame(frameIndex)}
              aria-current={frameIndex === activeFrameIndex ? "step" : undefined}
              style={({ pressed }) => [styles.frame, pressed && styles.framePressed]}
            >
              <FrameDisplay frameNumber={frameIndex + 1} rolls={rolls} scale={scale} frameScore={score} emptyRoll={" "} />
              <View style={[styles.indicator, frameIndex === activeFrameIndex && styles.indicatorActive]} />
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}
