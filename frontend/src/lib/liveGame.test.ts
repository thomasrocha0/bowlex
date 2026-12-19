import {
  canGoBack,
  canGoForward,
  changeLeave,
  completedFrames,
  currentStep,
  enterRoll,
  goBack,
  goForward,
  initialLiveGame,
  jumpToFrame,
  liveSteps,
  reachedFrameIndexes,
  type LiveGameState,
} from "./liveGame";
import { ALL_PINS_MASK, pinBit } from "./pinLeaves";

const mask = (...pins: number[]) => pins.reduce((bits, pin) => bits | pinBit(pin), 0);

function type(state: LiveGameState, chars: string, trackLeaves = true) {
  return [...chars].reduce((s, char) => enterRoll(s, char, trackLeaves), state);
}

describe("step order", () => {
  it("goes roll 1 -> leave -> roll 2 -> next frame", () => {
    let state = type(initialLiveGame(), "7");
    expect(currentStep(state, true)).toEqual({ kind: "leave", frameIndex: 0 });
    state = goForward(changeLeave(state, mask(4, 7, 10), true), true);
    expect(currentStep(state, true)).toEqual({ kind: "roll", frameIndex: 0, rollIndex: 1 });
    state = type(state, "2");
    expect(currentStep(state, true)).toEqual({ kind: "roll", frameIndex: 1, rollIndex: 0 });
  });

  it("skips the leave step without tracking, and after a strike", () => {
    expect(currentStep(type(initialLiveGame(), "7", false), false)).toEqual({ kind: "roll", frameIndex: 0, rollIndex: 1 });
    expect(currentStep(type(initialLiveGame(), "X"), true)).toEqual({ kind: "roll", frameIndex: 1, rollIndex: 0 });
  });

  it("prefills every pin after a gutter ball", () => {
    const state = type(initialLiveGame(), "0");
    expect(state.leaves[0]).toBe(ALL_PINS_MASK);
    expect(canGoForward(state, true)).toBe(true);
  });

  it("ends with a finish step after the 10th frame's bonus roll", () => {
    let state = type(initialLiveGame(), "XXXXXXXXX");
    state = type(state, "9");
    state = goForward(changeLeave(state, mask(10), true), true);
    state = type(state, "/");
    expect(currentStep(state, true)).toEqual({ kind: "roll", frameIndex: 9, rollIndex: 2 });
    state = type(state, "X");
    expect(currentStep(state, true)).toEqual({ kind: "finish" });
    expect(completedFrames(state)[9]).toEqual([9, 1, 10]);
  });
});

describe("navigation", () => {
  it("blocks forward until the current step is done", () => {
    let state = type(initialLiveGame(), "7");
    expect(canGoForward(state, true)).toBe(false);
    state = changeLeave(state, mask(4, 7), true);
    expect(canGoForward(state, true)).toBe(false);
    expect(goForward(state, true).position).toEqual(state.position);
    state = changeLeave(state, mask(4, 7, 10), true);
    expect(canGoForward(state, true)).toBe(true);
  });

  it("goes back through the steps and forward again without changing anything", () => {
    let state = type(initialLiveGame(), "X");
    expect(canGoBack(state, true)).toBe(true);
    state = goBack(state, true);
    expect(currentStep(state, true)).toEqual({ kind: "roll", frameIndex: 0, rollIndex: 0 });
    expect(canGoBack(state, true)).toBe(false);
    state = goForward(state, true);
    expect(currentStep(state, true)).toEqual({ kind: "roll", frameIndex: 1, rollIndex: 0 });
  });

  it("jumps to roll 1 of a reached frame only", () => {
    const state = type(initialLiveGame(), "XX");
    expect(currentStep(jumpToFrame(state, 0, true), true)).toEqual({ kind: "roll", frameIndex: 0, rollIndex: 0 });
    expect(jumpToFrame(state, 5, true)).toBe(state);
    expect(reachedFrameIndexes(state, true)).toEqual([0, 1, 2]);
  });
});

describe("editing an earlier frame", () => {
  it("retyping the same roll just moves on", () => {
    let state = type(initialLiveGame(), "XX");
    state = type(jumpToFrame(state, 0, true), "X");
    expect(currentStep(state, true)).toEqual({ kind: "roll", frameIndex: 1, rollIndex: 0 });
    expect(completedFrames(state)).toEqual([[10], [10]]);
  });

  it("changing a first roll clears that frame's later rolls and leave, but keeps later frames", () => {
    let state = type(initialLiveGame(), "7");
    state = goForward(changeLeave(state, mask(4, 7, 10), true), true);
    state = type(state, "2X");
    state = type(jumpToFrame(state, 0, true), "8");
    expect(state.boxes[0]).toEqual(["8", "", ""]);
    expect(state.leaves[0]).toBe(0);
    expect(state.boxes[1][0]).toBe("X");
    expect(currentStep(state, true)).toEqual({ kind: "leave", frameIndex: 0 });
    expect(liveSteps(state, true)).toHaveLength(2);
  });

  it("an invalid roll stays put", () => {
    const state = type(initialLiveGame(), "7", false);
    const next = enterRoll(state, "5", false);
    expect(next.boxes[0].slice(0, 2)).toEqual(["7", "5"]);
    expect(currentStep(next, false)).toEqual({ kind: "roll", frameIndex: 0, rollIndex: 1 });
  });
});
