import { validateFrame } from "./scoring";

const PINS = 10;
const FRAMES_PER_GAME = 10;

/** A single frame box may only ever contain one of these characters. */
export const FRAME_BOX_CHAR_PATTERN = /^[0-9X/]$/;

export type FrameInputStatus = "empty" | "incomplete" | "complete" | "invalid";

export interface FrameInputParseResult {
  status: FrameInputStatus;
  /** Numeric rolls decoded from the boxes filled so far (partial when incomplete/invalid). */
  rolls: number[];
  /**
   * How many boxes this frame's UI has room for: always 2 for frames 1-9,
   * and 2 or 3 for the 10th depending on whether a bonus roll has been
   * earned yet. Note a resolved strike in frames 1-9 leaves `rolls.length`
   * below this (1 roll, 2 boxes) — the caller should disable rather than
   * require the trailing box once `status` is "complete".
   */
  expectedBoxCount: number;
  error?: string;
}

export interface GameInputParseResult {
  /** Always length 10, one result per frame. */
  frames: FrameInputParseResult[];
  /**
   * The running game: each frame's rolls, in order, up to (not including)
   * the first frame that isn't complete. A frame only joins once it's
   * validated, so this is always safe to hand straight to the scoring
   * functions -- and it's exactly what gets submitted once all 10 are in.
   */
  runningFrames: number[][];
  isComplete: boolean;
}

type RollRead = { roll: number } | { error: string };

/**
 * Decodes one box against the rack it's thrown at. `isFirstBall` is tracked
 * separately rather than inferred from `pinsStanding === PINS`, since a
 * gutter first ball ("0") also leaves all 10 pins standing -- "0" then "/" is
 * a valid spare, and "0" then "X" isn't.
 */
function readRoll(box: string, pinsStanding: number, isFirstBall: boolean): RollRead {
  if (!FRAME_BOX_CHAR_PATTERN.test(box)) {
    return { error: 'Only 0-9, "X", and "/" are allowed.' };
  }
  if (box === "X") {
    return isFirstBall ? { roll: PINS } : { error: '"X" is only allowed on a frame\'s first roll -- use "/" for a spare.' };
  }
  if (box === "/") {
    return isFirstBall ? { error: '"/" can\'t be the first roll of a frame.' } : { roll: pinsStanding };
  }
  const digit = Number(box);
  return digit > pinsStanding ? { error: "Can't knock down more pins than are standing." } : { roll: digit };
}

function result(
  status: FrameInputStatus,
  rolls: number[],
  expectedBoxCount: number,
  error?: string
): FrameInputParseResult {
  return error ? { status, rolls, expectedBoxCount, error } : { status, rolls, expectedBoxCount };
}

/** Final gate for a frame the box scan resolved: validateFrame stays the one definition of a legal frame. */
function completeResult(frameNumber: number, rolls: number[], expectedBoxCount: number): FrameInputParseResult {
  const validation = validateFrame(frameNumber, rolls);
  return validation.valid
    ? result("complete", rolls, expectedBoxCount)
    : result("invalid", rolls, expectedBoxCount, validation.error);
}

/** Frames 1-9: one frame, at most two boxes -- a strike in the first box ends the frame. */
function parseOpenFrameInput(frameNumber: number, boxes: string[]): FrameInputParseResult {
  const BOX_COUNT = 2;
  const [first = "", second = ""] = boxes;
  const rolls: number[] = [];

  if (first === "") return result("empty", rolls, BOX_COUNT);

  const firstRead = readRoll(first, PINS, true);
  if ("error" in firstRead) return result("invalid", rolls, BOX_COUNT, firstRead.error);
  rolls.push(firstRead.roll);

  if (firstRead.roll === PINS) {
    return second === ""
      ? completeResult(frameNumber, rolls, BOX_COUNT)
      : result("invalid", rolls, BOX_COUNT, "A strike ends the frame -- leave the second box empty.");
  }

  if (second === "") return result("incomplete", rolls, BOX_COUNT);

  const secondRead = readRoll(second, PINS - firstRead.roll, false);
  if ("error" in secondRead) return result("invalid", rolls, BOX_COUNT, secondRead.error);
  rolls.push(secondRead.roll);

  return completeResult(frameNumber, rolls, BOX_COUNT);
}

function earnedBonusRoll(rolls: number[]): boolean {
  return rolls[0] === PINS || (rolls.length >= 2 && rolls[0] + rolls[1] === PINS);
}

/**
 * The 10th frame: up to three boxes, and the rack resets after every strike,
 * spare, or completed pair -- so a bonus roll is thrown at a fresh rack (or
 * at whatever a non-strike first bonus ball left standing). The third box is
 * only allowed once a strike or spare in the first two has earned it.
 */
function parseTenthFrameInput(boxes: string[]): FrameInputParseResult {
  const rolls: number[] = [];
  let pinsStanding = PINS;
  let isFirstBall = true;
  const boxCount = () => (earnedBonusRoll(rolls) ? 3 : 2);

  for (let i = 0; i < 3; i++) {
    const box = boxes[i] ?? "";
    if (box === "") break;

    if (i === 2 && !earnedBonusRoll(rolls)) {
      return result("invalid", rolls, boxCount(), "The 10th frame only gets a third roll after a strike or spare.");
    }

    const read = readRoll(box, pinsStanding, isFirstBall);
    if ("error" in read) return result("invalid", rolls, boxCount(), read.error);
    rolls.push(read.roll);

    if (isFirstBall && read.roll !== PINS) {
      pinsStanding -= read.roll;
      isFirstBall = false;
    } else {
      // A strike, or the second ball of a rack: either way the next ball is at a fresh rack.
      pinsStanding = PINS;
      isFirstBall = true;
    }
  }

  if (rolls.length === 0) return result("empty", rolls, boxCount());
  if (rolls.length < boxCount()) return result("incomplete", rolls, boxCount());
  return completeResult(FRAMES_PER_GAME, rolls, boxCount());
}

/** Validates one frame's boxes as they're typed. The 10th frame's bonus-roll rules get their own path. */
export function parseFrameInput(frameNumber: number, boxes: string[]): FrameInputParseResult {
  return frameNumber === FRAMES_PER_GAME ? parseTenthFrameInput(boxes) : parseOpenFrameInput(frameNumber, boxes);
}

export function parseGameInput(gameBoxChars: string[][]): GameInputParseResult {
  const frames = gameBoxChars.map((boxes, index) => parseFrameInput(index + 1, boxes));

  const runningFrames: number[][] = [];
  for (const frame of frames) {
    if (frame.status !== "complete") break;
    runningFrames.push(frame.rolls);
  }

  return { frames, runningFrames, isComplete: runningFrames.length === FRAMES_PER_GAME };
}
