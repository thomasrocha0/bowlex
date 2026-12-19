import { parseFrameInput, parseGameInput } from "./frameNotation";
import { ALL_PINS_MASK, isValidLeave } from "./pinLeaves";

const PINS = 10;
export const FRAMES_PER_GAME = 10;

/** One stop in the live game's carousel: frame 1 roll 1 -> frame 1 leave -> frame 1 roll 2 -> frame 2 roll 1 -> ... -> finish. */
export type LiveStep =
  | { kind: "roll"; frameIndex: number; rollIndex: number }
  | { kind: "leave"; frameIndex: number }
  | { kind: "finish" };

export interface LiveGameState {
  /** 10 frames, each a fixed length-3 array of raw box characters (unused slots are ""). */
  boxes: string[][];
  /** 10 frames, each a bitmask of pins left after the first roll (see pinLeaves). */
  leaves: number[];
  position: LiveStep;
}

const FIRST_STEP: LiveStep = { kind: "roll", frameIndex: 0, rollIndex: 0 };

export function initialLiveGame(): LiveGameState {
  return {
    boxes: Array.from({ length: FRAMES_PER_GAME }, () => ["", "", ""]),
    leaves: Array.from({ length: FRAMES_PER_GAME }, () => 0),
    position: FIRST_STEP,
  };
}

export function sameStep(a: LiveStep, b: LiveStep): boolean {
  if (a.kind !== b.kind) return false;
  if (a.kind === "finish" || b.kind === "finish") return true;
  if (a.frameIndex !== b.frameIndex) return false;
  return a.kind === "leave" || (b.kind === "roll" && a.rollIndex === b.rollIndex);
}

function isLeaveDone(state: LiveGameState, frameIndex: number): boolean {
  const firstRoll = parseFrameInput(frameIndex + 1, state.boxes[frameIndex]).rolls[0];
  return firstRoll !== undefined && isValidLeave([firstRoll], state.leaves[frameIndex]);
}

/**
 * Every step reachable so far, in order. The sequence stops at the first
 * step that isn't done (a roll not yet entered validly, or a leave that
 * doesn't match its first roll), so later steps only open up in order.
 * A strike's leave is always empty, so it gets no leave step.
 */
export function liveSteps(state: LiveGameState, trackLeaves: boolean): LiveStep[] {
  const steps: LiveStep[] = [];

  for (let frameIndex = 0; frameIndex < FRAMES_PER_GAME; frameIndex++) {
    const parsed = parseFrameInput(frameIndex + 1, state.boxes[frameIndex]);

    steps.push({ kind: "roll", frameIndex, rollIndex: 0 });
    if (parsed.rolls.length < 1) return steps;

    if (trackLeaves && parsed.rolls[0] !== PINS) {
      steps.push({ kind: "leave", frameIndex });
      if (!isLeaveDone(state, frameIndex)) return steps;
    }

    for (let rollIndex = 1; rollIndex < parsed.expectedBoxCount; rollIndex++) {
      if (parsed.status === "complete" && rollIndex >= parsed.rolls.length) break;
      steps.push({ kind: "roll", frameIndex, rollIndex });
      if (parsed.rolls.length <= rollIndex) return steps;
    }

    if (parsed.status !== "complete") return steps;
  }

  steps.push({ kind: "finish" });
  return steps;
}

/** The position, or the furthest reachable step if an edit has cut the position off. */
export function currentStep(state: LiveGameState, trackLeaves: boolean): LiveStep {
  const steps = liveSteps(state, trackLeaves);
  return steps.find((step) => sameStep(step, state.position)) ?? steps[steps.length - 1];
}

function stepIndex(steps: LiveStep[], step: LiveStep): number {
  return steps.findIndex((s) => sameStep(s, step));
}

export function canGoBack(state: LiveGameState, trackLeaves: boolean): boolean {
  const steps = liveSteps(state, trackLeaves);
  return stepIndex(steps, currentStep(state, trackLeaves)) > 0;
}

/** Forward is only open once the current step is done, which is exactly when the sequence has a step after it. */
export function canGoForward(state: LiveGameState, trackLeaves: boolean): boolean {
  const steps = liveSteps(state, trackLeaves);
  return stepIndex(steps, currentStep(state, trackLeaves)) < steps.length - 1;
}

export function goBack(state: LiveGameState, trackLeaves: boolean): LiveGameState {
  const steps = liveSteps(state, trackLeaves);
  const index = stepIndex(steps, currentStep(state, trackLeaves));
  return index > 0 ? { ...state, position: steps[index - 1] } : state;
}

export function goForward(state: LiveGameState, trackLeaves: boolean): LiveGameState {
  const steps = liveSteps(state, trackLeaves);
  const index = stepIndex(steps, currentStep(state, trackLeaves));
  return index < steps.length - 1 ? { ...state, position: steps[index + 1] } : state;
}

/** Jumps to roll 1 of a frame, if that frame has been reached. */
export function jumpToFrame(state: LiveGameState, frameIndex: number, trackLeaves: boolean): LiveGameState {
  const target: LiveStep = { kind: "roll", frameIndex, rollIndex: 0 };
  return liveSteps(state, trackLeaves).some((step) => sameStep(step, target)) ? { ...state, position: target } : state;
}

/** Frames with at least one step reachable, i.e. the ones the frame bar shows. */
export function reachedFrameIndexes(state: LiveGameState, trackLeaves: boolean): number[] {
  const indexes = new Set<number>();
  for (const step of liveSteps(state, trackLeaves)) if (step.kind !== "finish") indexes.add(step.frameIndex);
  return [...indexes];
}

/**
 * Types into the box for the current roll step. Changing a roll clears the
 * frame's later rolls, and changing the first roll resets the leave (to
 * every pin after a gutter ball, the only valid leave there). Moves on to
 * the next step once the roll is in. Retyping the same character just moves on.
 */
export function enterRoll(state: LiveGameState, char: string, trackLeaves: boolean): LiveGameState {
  const step = currentStep(state, trackLeaves);
  if (step.kind !== "roll") return state;
  const { frameIndex, rollIndex } = step;

  if (char !== "" && state.boxes[frameIndex][rollIndex] === char) return goForward(state, trackLeaves);

  const frameBoxes = state.boxes[frameIndex].map((box, i) => (i < rollIndex ? box : i === rollIndex ? char : ""));
  const boxes = state.boxes.map((frame, i) => (i === frameIndex ? frameBoxes : frame));
  let leaves = state.leaves;
  if (rollIndex === 0) {
    const firstRoll = parseFrameInput(frameIndex + 1, frameBoxes).rolls[0];
    leaves = state.leaves.map((leave, i) => (i === frameIndex ? (firstRoll === 0 ? ALL_PINS_MASK : 0) : leave));
  }

  const next = { boxes, leaves, position: step };
  const rollIn = parseFrameInput(frameIndex + 1, frameBoxes).rolls.length > rollIndex;
  return rollIn ? goForward(next, trackLeaves) : next;
}

export function changeLeave(state: LiveGameState, leave: number, trackLeaves: boolean): LiveGameState {
  const step = currentStep(state, trackLeaves);
  if (step.kind !== "leave") return state;
  return { ...state, leaves: state.leaves.map((value, i) => (i === step.frameIndex ? leave : value)) };
}

export function hasLiveGameStarted(state: LiveGameState): boolean {
  return state.boxes.some((frame) => frame.some((box) => box !== ""));
}

/** The leading run of complete frames' rolls, for scoring. All 10 once the game is done. */
export function completedFrames(state: LiveGameState): number[][] {
  return parseGameInput(state.boxes).runningFrames;
}
