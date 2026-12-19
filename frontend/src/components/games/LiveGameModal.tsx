import { useEffect, useRef, useState, type ComponentRef } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "../Button";
import { Modal } from "../Modal";
import { Toggle } from "../Toggle";
import { useCreateSeriesWithGames } from "../../hooks/games/useCreateSeriesWithGames";
import { useAskForLeaves } from "../../hooks/settings/useUserSettings";
import { useScreenSize } from "../../hooks/useScreenSize";
import { parseFrameInput } from "../../lib/frameNotation";
import {
  canGoBack,
  canGoForward,
  changeLeave,
  completedFrames,
  currentStep,
  enterRoll,
  goBack,
  goForward,
  hasLiveGameStarted,
  initialLiveGame,
  jumpToFrame,
  reachedFrameIndexes,
} from "../../lib/liveGame";
import { countPins, isValidLeave } from "../../lib/pinLeaves";
import { calculateFrameScores, calculateGameScore } from "../../lib/scoring";
import { FrameInput } from "./FrameInput";
import { frameInputScaleToFit } from "./FrameInputStylings";
import { LiveFramesBar } from "./LiveFramesBar";
import { PinLeaveInput } from "./PinLeaveInput";
import { pinLeaveRackWidth } from "./PinLeaveInputStylings";
import { liveGameColors, styles } from "./LiveGameModalStylings";

const PINS = 10;

interface LiveGameModalProps {
  visible: boolean;
  profileId: string;
  onClose: () => void;
}

/**
 * One step at a time, in a carousel: frame 1 roll 1 -> frame 1 leave ->
 * frame 1 roll 2 -> frame 2 roll 1 -> ... (see lib/liveGame). Closing keeps
 * the game in progress; it's only cleared once saved.
 */
export function LiveGameModal({ visible, profileId, onClose }: LiveGameModalProps) {
  const [game, setGame] = useState(initialLiveGame);
  // undefined = follow the user's "ask for pin leaves" preference
  const [trackLeavesOverride, setTrackLeavesOverride] = useState<boolean>();
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const boxRefs = useRef<Array<ComponentRef<typeof TextInput> | null>>([]);
  const askForLeaves = useAskForLeaves();
  const trackLeaves = trackLeavesOverride ?? askForLeaves;
  const isMobile = useScreenSize() === "mobile";
  const createSeries = useCreateSeriesWithGames();

  const step = currentStep(game, trackLeaves);
  const frames = completedFrames(game);
  const frameScores = calculateFrameScores(frames);
  const stepFrameIndex = step.kind === "finish" ? null : step.frameIndex;
  const stepFrame = stepFrameIndex === null ? null : parseFrameInput(stepFrameIndex + 1, game.boxes[stepFrameIndex]);

  const isMeasured = stageSize.width > 0;
  const rollKey = step.kind === "roll" ? `${step.frameIndex}-${step.rollIndex}` : null;
  // Deferred a tick, as in GameInput, so iOS doesn't drop the focus call.
  useEffect(() => {
    if (!visible || !isMeasured || step.kind !== "roll") return;
    const timer = setTimeout(() => boxRefs.current[step.rollIndex]?.focus(), 0);
    return () => clearTimeout(timer);
  }, [visible, isMeasured, rollKey]);

  const update = (change: (state: typeof game, trackLeaves: boolean) => typeof game) =>
    setGame((state) => change(state, trackLeaves));

  const handleSave = () => {
    createSeries.mutate(
      {
        profileId,
        bowledAt: new Date().toISOString(),
        games: [frames.map((rolls, i) => ({ rolls, leave: trackLeaves ? game.leaves[i] : null }))],
      },
      {
        onSuccess: () => {
          setGame(initialLiveGame());
          setTrackLeavesOverride(undefined);
          createSeries.reset();
          onClose();
        },
      }
    );
  };

  const stepTitle =
    step.kind === "finish"
      ? "Game complete"
      : step.kind === "leave"
        ? `Frame ${step.frameIndex + 1} · Pin leave`
        : `Frame ${step.frameIndex + 1} · Roll ${step.rollIndex + 1}`;

  const renderStage = () => {
    if (!isMeasured) return null;
    const { width, height } = stageSize;

    if (step.kind === "roll" && stepFrame) {
      return (
        <FrameInput
          frameNumber={step.frameIndex + 1}
          scale={frameInputScaleToFit(step.frameIndex + 1, width, height)}
          boxes={game.boxes[step.frameIndex]}
          frame={{
            status: stepFrame.status,
            expectedBoxCount: stepFrame.expectedBoxCount,
            filledBoxCount: stepFrame.rolls.length,
            error: stepFrame.error,
            frameScore: frameScores[step.frameIndex],
          }}
          editableBoxIndex={step.rollIndex}
          onChangeBox={(_boxIndex, char) => update((state, track) => enterRoll(state, char, track))}
          onBackspace={() => update((state, track) => enterRoll(state, "", track))}
          registerBoxRef={(boxIndex, el) => {
            boxRefs.current[boxIndex] = el;
          }}
        />
      );
    }

    if (step.kind === "leave") {
      // The rack is as tall as it is wide (four rows of pins, four across).
      const rackScale = Math.min(width, height) / pinLeaveRackWidth(1);
      return (
        <PinLeaveInput
          scale={rackScale}
          leave={game.leaves[step.frameIndex]}
          onChangeLeave={(leave) => update((state, track) => changeLeave(state, leave, track))}
        />
      );
    }

    return (
      <View style={styles.complete}>
        <Text style={styles.completeScore}>{calculateGameScore(frames)}</Text>
        <Button label="Save Game" onPress={handleSave} loading={createSeries.isPending} disabled={!profileId} />
        {createSeries.isError && <Text style={styles.error}>{createSeries.error.message}</Text>}
      </View>
    );
  };

  const renderMessage = () => {
    if (step.kind === "roll") {
      return stepFrame?.error ? <Text style={[styles.message, styles.messageError]}>{stepFrame.error}</Text> : null;
    }
    if (step.kind === "leave" && stepFrame) {
      const firstRoll = stepFrame.rolls[0];
      const target = PINS - firstRoll;
      const selected = countPins(game.leaves[step.frameIndex]);
      const isValid = isValidLeave([firstRoll], game.leaves[step.frameIndex]);
      return (
        <Text style={[styles.message, !isValid && selected > target && styles.messageError]}>
          {`Select the ${target} pin${target === 1 ? "" : "s"} left standing (${selected} selected)`}
        </Text>
      );
    }
    return null;
  };

  const isFirstStep = !canGoBack(game, trackLeaves);
  const isLastStep = step.kind === "finish";
  const forwardEnabled = canGoForward(game, trackLeaves);
  const hasStarted = hasLiveGameStarted(game);

  const handleReset = () => {
    setGame(initialLiveGame());
    setTrackLeavesOverride(undefined);
    createSeries.reset();
  };

  return (
    <Modal
      visible={visible}
      onClose={onClose}
      title="Live Game"
      cardStyle={styles.card}
      floating={!isMobile}
      headerCenter={<Button label="Reset" variant="danger" size="small" onPress={handleReset} disabled={!hasStarted} />}
    >
      <View style={styles.body}>
        <View style={styles.statusRow}>
          <View style={styles.trackLeaves}>
            <Text style={styles.trackLeavesLabel}>Track pin leaves</Text>
            <Toggle
              value={trackLeaves}
              onValueChange={setTrackLeavesOverride}
              // Switching mid-game would leave earlier frames with or without leaves.
              disabled={hasStarted}
              accessibilityLabel="Track pin leaves for this game"
            />
          </View>
          <Text style={styles.score}>{frames.length > 0 ? calculateGameScore(frames) : "--"}</Text>
        </View>

        <View style={styles.carousel}>
          <Pressable
            role="button"
            aria-label="Previous step"
            aria-hidden={isFirstStep}
            disabled={isFirstStep}
            onPress={() => update(goBack)}
            style={[styles.arrow, isFirstStep && styles.arrowHidden]}
          >
            <Ionicons name="chevron-back" size={36} color={liveGameColors.arrow} />
          </Pressable>

          <View style={styles.slide}>
            <Text style={styles.stepTitle}>{stepTitle}</Text>
            <View
              style={styles.stage}
              onLayout={(e) => setStageSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
            >
              {renderStage()}
            </View>
            <View style={styles.messageArea}>{renderMessage()}</View>
          </View>

          <Pressable
            role="button"
            aria-label="Next step"
            aria-hidden={isLastStep}
            aria-disabled={!forwardEnabled}
            disabled={!forwardEnabled}
            onPress={() => update(goForward)}
            style={[styles.arrow, isLastStep && styles.arrowHidden]}
          >
            <Ionicons name="chevron-forward" size={36} color={forwardEnabled ? liveGameColors.arrow : liveGameColors.arrowDisabled} />
          </Pressable>
        </View>

        <View style={styles.barSection}>
          <LiveFramesBar
            frames={reachedFrameIndexes(game, trackLeaves).map((frameIndex) => ({
              frameIndex,
              rolls: parseFrameInput(frameIndex + 1, game.boxes[frameIndex]).rolls,
              score: frameScores[frameIndex] ?? null,
            }))}
            activeFrameIndex={stepFrameIndex}
            onSelectFrame={(frameIndex) => update((state, track) => jumpToFrame(state, frameIndex, track))}
          />
        </View>
      </View>
    </Modal>
  );
}
