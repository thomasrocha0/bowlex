import {
  ALL_PINS_MASK,
  countPins,
  findFirstInvalidLeave,
  hasPin,
  isValidLeave,
  pinAtPoint,
  pinBit,
  setPin,
  togglePin,
} from "./pinLeaves";

const mask = (...pins: number[]) => pins.reduce((bits, pin) => bits | pinBit(pin), 0);

describe("pinBit", () => {
  it("maps the 1 pin to 1 and the 10 pin to 512", () => {
    expect(pinBit(1)).toBe(1);
    expect(pinBit(10)).toBe(512);
    expect(ALL_PINS_MASK).toBe(1023);
  });
});

describe("pin mask helpers", () => {
  it("toggles, sets and reads pins", () => {
    expect(togglePin(0, 7)).toBe(64);
    expect(togglePin(64, 7)).toBe(0);
    expect(setPin(mask(4), 7, true)).toBe(mask(4, 7));
    expect(setPin(mask(4, 7), 7, true)).toBe(mask(4, 7));
    expect(setPin(mask(4, 7), 7, false)).toBe(mask(4));
    expect(setPin(mask(4), 7, false)).toBe(mask(4));
    expect(hasPin(mask(4, 7, 10), 7)).toBe(true);
    expect(hasPin(mask(4, 7, 10), 6)).toBe(false);
  });

  it("counts pins", () => {
    expect(countPins(0)).toBe(0);
    expect(countPins(mask(4, 7, 10))).toBe(3);
    expect(countPins(ALL_PINS_MASK)).toBe(10);
  });
});

describe("isValidLeave", () => {
  it("accepts 0 after a strike and rejects any pin", () => {
    expect(isValidLeave([10], 0)).toBe(true);
    expect(isValidLeave([10], mask(7))).toBe(false);
  });

  it("accepts a leave whose pin count matches the pins left standing", () => {
    expect(isValidLeave([7, 2], mask(4, 7, 10))).toBe(true);
    expect(isValidLeave([7, 2], mask(7, 10))).toBe(false);
    expect(isValidLeave([7, 2], mask(4, 6, 7, 10))).toBe(false);
  });

  it("requires all 10 pins after a gutter first ball", () => {
    expect(isValidLeave([0, 5], ALL_PINS_MASK)).toBe(true);
    expect(isValidLeave([0, 5], 0)).toBe(false);
  });

  it("only looks at the first roll of a 10th frame", () => {
    expect(isValidLeave([10, 9, 1], 0)).toBe(true);
    expect(isValidLeave([8, 2, 10], mask(7, 10))).toBe(true);
  });

  it("rejects out-of-range or non-integer masks, and frames with no rolls", () => {
    expect(isValidLeave([9, 0], 1024)).toBe(false);
    expect(isValidLeave([9, 0], -1)).toBe(false);
    expect(isValidLeave([9, 0], 1.5)).toBe(false);
    expect(isValidLeave([], 0)).toBe(false);
  });
});

describe("findFirstInvalidLeave", () => {
  const strikes = Array.from({ length: 10 }, () => [10]);
  const noLeaves = Array.from({ length: 10 }, () => 0);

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

describe("pinAtPoint", () => {
  // pin 10, gap 2: pitch 12, rack 46 wide
  const at = (x: number, y: number) => pinAtPoint(x, y, 10, 2);

  it("finds pins in the back row", () => {
    expect(at(5, 5)).toBe(7);
    expect(at(41, 5)).toBe(10);
  });

  it("accounts for shorter rows being centered", () => {
    expect(at(11, 17)).toBe(4);
    expect(at(23, 41)).toBe(1);
  });

  it("returns null in the gaps and outside the rack", () => {
    expect(at(11, 5)).toBeNull();
    expect(at(5, 11)).toBeNull();
    expect(at(2, 17)).toBeNull();
    expect(at(5, 60)).toBeNull();
    expect(at(-1, 5)).toBeNull();
  });
});
