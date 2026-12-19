import { findFirstInvalidLeave, isValidLeave, pinAtPoint, setPin, togglePin } from "./pinLeaves";

describe("isValidLeave", () => {
  it("accepts an empty leave after a strike", () => {
    expect(isValidLeave([10], [])).toBe(true);
  });

  it("rejects any pin after a strike", () => {
    expect(isValidLeave([10], [7])).toBe(false);
  });

  it("accepts a leave whose size matches the pins left standing", () => {
    expect(isValidLeave([7, 2], [4, 7, 10])).toBe(true);
  });

  it("rejects a leave with too few or too many pins", () => {
    expect(isValidLeave([7, 2], [7, 10])).toBe(false);
    expect(isValidLeave([7, 2], [4, 6, 7, 10])).toBe(false);
  });

  it("requires all 10 pins after a gutter first ball", () => {
    expect(isValidLeave([0, 5], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10])).toBe(true);
    expect(isValidLeave([0, 5], [])).toBe(false);
  });

  it("only looks at the first roll of a 10th frame", () => {
    expect(isValidLeave([10, 9, 1], [])).toBe(true);
    expect(isValidLeave([8, 2, 10], [7, 10])).toBe(true);
  });

  it("rejects duplicate or out-of-range pins", () => {
    expect(isValidLeave([8, 1], [7, 7])).toBe(false);
    expect(isValidLeave([8, 1], [0, 7])).toBe(false);
    expect(isValidLeave([8, 1], [7, 11])).toBe(false);
  });

  it("rejects a frame with no rolls", () => {
    expect(isValidLeave([], [])).toBe(false);
  });
});

describe("findFirstInvalidLeave", () => {
  const strikes = Array.from({ length: 10 }, () => [10]);
  const noLeaves = Array.from({ length: 10 }, () => []);

  it("returns null when every tracked frame is valid", () => {
    expect(findFirstInvalidLeave([{ frames: strikes, leaves: noLeaves, trackLeaves: true }])).toBeNull();
  });

  it("skips games that aren't tracking leaves", () => {
    const frames = Array.from({ length: 10 }, () => [9, 0]);
    expect(findFirstInvalidLeave([{ frames, leaves: noLeaves, trackLeaves: false }])).toBeNull();
  });

  it("returns the first bad frame across games", () => {
    const frames = strikes.map((rolls, i) => (i === 4 ? [9, 1] : rolls));
    expect(
      findFirstInvalidLeave([
        { frames: strikes, leaves: noLeaves, trackLeaves: true },
        { frames, leaves: noLeaves, trackLeaves: true },
      ])
    ).toEqual({ gameIndex: 1, frameIndex: 4 });
  });
});

describe("togglePin", () => {
  it("adds a pin in sorted order and removes it again", () => {
    expect(togglePin([4, 10], 7)).toEqual([4, 7, 10]);
    expect(togglePin([4, 7, 10], 7)).toEqual([4, 10]);
  });
});

describe("setPin", () => {
  it("selects or clears a pin, leaving it alone if already in that state", () => {
    expect(setPin([4], 7, true)).toEqual([4, 7]);
    expect(setPin([4, 7], 7, true)).toEqual([4, 7]);
    expect(setPin([4, 7], 7, false)).toEqual([4]);
    expect(setPin([4], 7, false)).toEqual([4]);
  });
});

describe("pinAtPoint", () => {
  // pin 10, gap 2: pitch 12, rack 46 wide
  const at = (x: number, y: number) => pinAtPoint(x, y, 10, 2);

  it("finds pins in the back row", () => {
    expect(at(5, 5)).toBe(7);
    expect(at(41, 5)).toBe(10);
  });

  it("accounts for shorter rows being centered", () => {
    expect(at(11, 17)).toBe(4); // row of 3 starts at x=6
    expect(at(23, 41)).toBe(1); // head pin starts at x=18
  });

  it("returns null in the gaps and outside the rack", () => {
    expect(at(11, 5)).toBeNull();
    expect(at(5, 11)).toBeNull();
    expect(at(2, 17)).toBeNull();
    expect(at(5, 60)).toBeNull();
    expect(at(-1, 5)).toBeNull();
  });
});
