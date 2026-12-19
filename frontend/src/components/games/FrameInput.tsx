import type { ComponentRef } from "react";
import { Text, TextInput, View } from "react-native";
import { FRAME_BOX_CHAR_PATTERN, type FrameInputStatus } from "../../lib/frameNotation";
import { styles, BASE_SIZES, frameInputContentWidth } from "./FrameInputStylings";
import { frameColors } from "./FrameDisplayStylings";
import { PinLeaveInput } from "./PinLeaveInput";


/** Everything GameInput already derives from parseFrameInput for one frame, bundled to keep FrameInputProps short. */
export interface FrameInputSummary {
  status: FrameInputStatus;
  expectedBoxCount: number;
  /** `rolls.length` from the matching parseFrameInput result. */
  filledBoxCount: number;
  error?: string;
  frameScore?: number | null;
}

interface FrameInputProps {
  frameNumber: number;
  scale: number;
  /** Raw characters typed so far, padded to at least `expectedBoxCount`. */
  boxes: string[];
  frame: FrameInputSummary;
  onChangeBox: (boxIndex: number, char: string) => void;
  /** Fired on a Backspace keypress (web/iOS only -- see GameInput), even when the box is already empty. */
  onBackspace: (boxIndex: number) => void;
  /** Lets the parent (GameInput) manage a cross-frame ref table so typing can advance focus into the next frame. */
  registerBoxRef: (boxIndex: number, el: ComponentRef<typeof TextInput> | null) => void;
  disabled?: boolean;
  /** Pins left after the first roll; omit to hide the pin leave input (game isn't tracking leaves). */
  leave?: number;
  onChangeLeave?: (leave: number) => void;
  /** Outlines the whole frame as the one to fix (first bad leave on submit). */
  highlighted?: boolean;
  /** Only this box can be edited; the rest are shown read-only. */
  editableBoxIndex?: number;
}


/**
 * Presentational only -- the parent (GameInput) runs parseFrameInput once
 * for the whole game and passes the result down, so parsing doesn't happen
 * once per frame per render. Focus-advancing also lives in GameInput since
 * it alone knows about neighboring frames' boxes.
 */
export function FrameInput({
  frameNumber,
  scale,
  boxes,
  frame,
  onChangeBox,
  onBackspace,
  registerBoxRef,
  disabled,
  leave,
  onChangeLeave,
  highlighted,
  editableBoxIndex,
}: FrameInputProps) {
  const { status, expectedBoxCount, filledBoxCount, error, frameScore } = frame;
  const sizeStyle = {
    boxSize: BASE_SIZES.box * scale,
    fontSize: BASE_SIZES.font * scale,
    scoreFontSize: BASE_SIZES.scoreFont * scale
  };
  // Fixed regardless of whether the pin rack is shown, or whether the 10th frame has earned its third box.
  const minWidth = frameInputContentWidth(frameNumber, scale);
  const isInvalid = status === "invalid" && Boolean(error);
  const borderColor = status === "invalid" ? frameColors.invalidBorder : frameColors.border;

  // A resolved frame (e.g. a strike in frames 1-9) leaves trailing boxes
  // permanently inert; otherwise only the next box to fill is editable.
  const isBoxDisabled = (index: number) => {
    if (disabled) return true;
    if (editableBoxIndex !== undefined) return index !== editableBoxIndex;
    if (status === "complete") return index >= filledBoxCount;
    return index > filledBoxCount;
  };

  const handleChangeText = (index: number, text: string) => {
    if (text === "") {
      onChangeBox(index, "");
      return;
    }
    const upper = text.toUpperCase();
    if (!FRAME_BOX_CHAR_PATTERN.test(upper)) return;
    onChangeBox(index, upper);
  };

  return (
    <View style={[styles.container, styles.containerContentBox, { minWidth }, highlighted && styles.containerHighlighted]}>
      <Text style={[styles.frameNumber, { fontSize: BASE_SIZES.frameNumberFont * scale }]}>{frameNumber}</Text>
      <View style={styles.boxesRow}>
        {Array.from({ length: expectedBoxCount }, (_, index) => (
          <TextInput
            key={index}
            ref={(el) => registerBoxRef(index, el)}
            style={[
              styles.box,
              {
                width: sizeStyle.boxSize,
                height: sizeStyle.boxSize,
                fontSize: sizeStyle.fontSize,
                borderColor,
                backgroundColor: isBoxDisabled(index) ? frameColors.disabledBorder : frameColors.background,
              },
            ]}
            value={boxes[index] ?? ""}
            onChangeText={(text) => handleChangeText(index, text)}
            onKeyPress={({ nativeEvent }) => {
              if (nativeEvent.key === "Backspace") onBackspace(index);
            }}
            editable={!isBoxDisabled(index)}
            selectTextOnFocus
            maxLength={1}
            autoCapitalize="characters"
            keyboardType="numbers-and-punctuation"
          />
        ))}
      </View>
      <Text
        style={[styles.score, { fontSize: sizeStyle.scoreFontSize, minHeight: BASE_SIZES.scoreMinHeight * scale }]}
        numberOfLines={1}
      >
        {frameScore ?? ""}
      </Text>
      {leave !== undefined && (
        <PinLeaveInput
          scale={scale}
          leave={leave}
          onChangeLeave={(next) => onChangeLeave?.(next)}
          disabled={disabled}
        />
      )}
      <Text
        style={[
          styles.error,
          { fontSize: BASE_SIZES.errorFont * scale, maxWidth: BASE_SIZES.errorMaxWidth * scale },
          !isInvalid && styles.errorHidden,
        ]}
        numberOfLines={1}
        aria-hidden={!isInvalid}
      >
        {"Invalid Frame"}
      </Text>
    </View>
  );
}
