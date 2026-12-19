import { parseFrameInput, parseGameInput } from "./frameNotation";

describe("parseFrameInput", () => {
  it("reports empty status for no boxes filled", () => {
    expect(parseFrameInput(1, ["", ""])).toEqual({ status: "empty", rolls: [], expectedBoxCount: 2 });
  });

  it("reports incomplete status after a single non-strike digit in frames 1-9", () => {
    const result = parseFrameInput(1, ["4", ""]);
    expect(result.status).toBe("incomplete");
    expect(result.rolls).toEqual([4]);
  });

  it("completes a frame with two rolls summing to 10 or less", () => {
    const result = parseFrameInput(1, ["4", "3"]);
    expect(result).toEqual({ status: "complete", rolls: [4, 3], expectedBoxCount: 2 });
  });

  it("rejects two rolls summing over 10", () => {
    const result = parseFrameInput(1, ["6", "5"]);
    expect(result.status).toBe("invalid");
  });

  it("rejects a digit that exceeds the pins standing", () => {
    const result = parseFrameInput(1, ["6", "5"]);
    expect(result.error).toMatch(/more pins/i);
  });

  it("completes a strike frame after a single box in frames 1-9", () => {
    const result = parseFrameInput(1, ["X", ""]);
    expect(result).toEqual({ status: "complete", rolls: [10], expectedBoxCount: 2 });
  });

  it("resolves a spare via the / shorthand", () => {
    const result = parseFrameInput(1, ["6", "/"]);
    expect(result).toEqual({ status: "complete", rolls: [6, 4], expectedBoxCount: 2 });
  });

  it("rejects / as the first roll of a frame", () => {
    const result = parseFrameInput(1, ["/", ""]);
    expect(result.status).toBe("invalid");
    expect(result.error).toBe(`"/" can't be the first roll of a rack.`);
    expect(result.rolls).toEqual([]);
  });

  it("rejects X once pins are already down", () => {
    const result = parseFrameInput(1, ["4", "X"]);
    expect(result.status).toBe("invalid");
  });

  it("resolves a gutter-then-spare via 0 then /", () => {
    const result = parseFrameInput(1, ["0", "/"]);
    expect(result).toEqual({ status: "complete", rolls: [0, 10], expectedBoxCount: 2 });
  });

  it("rejects X as the second roll even after a gutter ball", () => {
    const result = parseFrameInput(1, ["0", "X"]);
    expect(result.status).toBe("invalid");
  });

  it("completes a gutter-gutter open frame", () => {
    const result = parseFrameInput(1, ["0", "0"]);
    expect(result).toEqual({ status: "complete", rolls: [0, 0], expectedBoxCount: 2 });
  });

  it("10th frame: 0 then / earns a bonus roll", () => {
    const result = parseFrameInput(10, ["0", "/", "7"]);
    expect(result).toEqual({ status: "complete", rolls: [0, 10, 7], expectedBoxCount: 3 });
  });

  it("10th frame: strike then 0 then / is a spare on the fresh rack", () => {
    const result = parseFrameInput(10, ["X", "0", "/"]);
    expect(result).toEqual({ status: "complete", rolls: [10, 0, 10], expectedBoxCount: 3 });
  });

  it("10th frame: strike then 0 then X is invalid", () => {
    const result = parseFrameInput(10, ["X", "0", "X"]);
    expect(result.status).toBe("invalid");
  });

  it("10th frame: perfect game boxes resolve as three strikes", () => {
    const result = parseFrameInput(10, ["X", "X", "X"]);
    expect(result).toEqual({ status: "complete", rolls: [10, 10, 10], expectedBoxCount: 3 });
  });

  it("10th frame: strike then partial rolls does not exceed the fresh rack", () => {
    const result = parseFrameInput(10, ["X", "7", "2"]);
    expect(result).toEqual({ status: "complete", rolls: [10, 7, 2], expectedBoxCount: 3 });
  });

  it("10th frame: strike then rolls exceeding the fresh rack are invalid", () => {
    const result = parseFrameInput(10, ["X", "7", "8"]);
    expect(result.status).toBe("invalid");
  });

  it("10th frame: 9 then spare then a fresh bonus roll", () => {
    const result = parseFrameInput(10, ["9", "/", "6"]);
    expect(result).toEqual({ status: "complete", rolls: [9, 1, 6], expectedBoxCount: 3 });
  });

  it("10th frame: open frame needs only two boxes", () => {
    const result = parseFrameInput(10, ["5", "3", ""]);
    expect(result).toEqual({ status: "complete", rolls: [5, 3], expectedBoxCount: 2 });
  });

  it("rejects a second box after a strike in frames 1-9", () => {
    const result = parseFrameInput(1, ["X", "3"]);
    expect(result.status).toBe("invalid");
    expect(result.rolls).toEqual([10]);
  });

  it("10th frame: a third box without a strike or spare is invalid", () => {
    const result = parseFrameInput(10, ["5", "3", "4"]);
    expect(result.status).toBe("invalid");
    expect(result.expectedBoxCount).toBe(2);
  });

  it("10th frame: a spare earns a third box but is incomplete until it is filled", () => {
    const result = parseFrameInput(10, ["6", "/", ""]);
    expect(result).toEqual({ status: "incomplete", rolls: [6, 4], expectedBoxCount: 3 });
  });

  it("10th frame: double strike then a digit resolves", () => {
    const result = parseFrameInput(10, ["X", "X", "9"]);
    expect(result).toEqual({ status: "complete", rolls: [10, 10, 9], expectedBoxCount: 3 });
  });

  it("10th frame: earning a bonus roll but stopping at two boxes is incomplete", () => {
    const result = parseFrameInput(10, ["X", "", ""]);
    expect(result.status).toBe("incomplete");
    expect(result.expectedBoxCount).toBe(3);
  });
});

describe("parseGameInput", () => {
  const emptyFrame = ["", ""];

  it("is not complete when any frame is incomplete", () => {
    const gameBoxChars = [["4", ""], ...Array.from({ length: 9 }, () => emptyFrame)];
    const result = parseGameInput(gameBoxChars);
    expect(result.isComplete).toBe(false);
    expect(result.runningFrames).toEqual([]);
  });

  it("is not complete when any frame is invalid", () => {
    const gameBoxChars = [["6", "5"], ...Array.from({ length: 9 }, () => emptyFrame)];
    const result = parseGameInput(gameBoxChars);
    expect(result.isComplete).toBe(false);
  });

  it("is complete when all 10 frames resolve, including the 10th's bonus rolls", () => {
    const gameBoxChars = [
      ["X", ""],
      ["7", "2"],
      ["9", "0"],
      ["X", ""],
      ["0", "8"],
      ["8", "2"],
      ["0", "6"],
      ["X", ""],
      ["X", ""],
      ["X", "8", "1"],
    ];
    const result = parseGameInput(gameBoxChars);
    expect(result.isComplete).toBe(true);
    expect(result.runningFrames).toHaveLength(10);
    expect(result.runningFrames[9]).toEqual([10, 8, 1]);
  });

  it("builds the running game from complete frames, stopping at the first incomplete one", () => {
    const gameBoxChars = [["X", ""], ["7", "/"], ["4", ""], ["5", "4"], ...Array.from({ length: 6 }, () => emptyFrame)];
    const result = parseGameInput(gameBoxChars);
    expect(result.runningFrames).toEqual([[10], [7, 3]]);
    expect(result.isComplete).toBe(false);
  });

  it("stops the running game at an invalid frame", () => {
    const gameBoxChars = [["3", "4"], ["8", "5"], ["5", "4"], ...Array.from({ length: 7 }, () => emptyFrame)];
    expect(parseGameInput(gameBoxChars).runningFrames).toEqual([[3, 4]]);
  });
});
