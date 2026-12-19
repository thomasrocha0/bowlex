const PINS = 10;
export const ALL_PINS_MASK = (1 << PINS) - 1;

/** Pin numbers as the bowler sees the rack, back row first. */
export const PIN_ROWS: readonly (readonly number[])[] = [[7, 8, 9, 10], [4, 5, 6], [2, 3], [1]];

/**
 * A leave is a 10-bit mask of the pins still standing after the first roll:
 * bit (n - 1) set = pin n left, so the 1 pin is 1 and the 10 pin is 512.
 * 0 means nothing was left (a strike).
 */
export function pinBit(pin: number): number {
  return 1 << (pin - 1);
}

export function hasPin(leave: number, pin: number): boolean {
  return (leave & pinBit(pin)) !== 0;
}

export function togglePin(leave: number, pin: number): number {
  return leave ^ pinBit(pin);
}

export function setPin(leave: number, pin: number, selected: boolean): number {
  return selected ? leave | pinBit(pin) : leave & ~pinBit(pin);
}

export function countPins(leave: number): number {
  let count = 0;
  for (let bits = leave; bits; bits &= bits - 1) count++;
  return count;
}

/** A leave is valid when it marks exactly as many pins as the frame's first roll left standing. */
export function isValidLeave(rolls: number[], leave: number): boolean {
  if (rolls.length === 0) return false;
  if (!Number.isInteger(leave) || leave < 0 || leave > ALL_PINS_MASK) return false;
  return countPins(leave) === PINS - rolls[0];
}

export interface LeaveCheckGame {
  frames: number[][];
  leaves: number[];
  trackLeaves: boolean;
}

/** The first frame, across all games in order, whose leave doesn't match its first roll. Untracked games are skipped. */
export function findFirstInvalidLeave(games: LeaveCheckGame[]): { gameIndex: number; frameIndex: number } | null {
  for (const [gameIndex, game] of games.entries()) {
    if (!game.trackLeaves) continue;
    for (const [frameIndex, rolls] of game.frames.entries()) {
      if (!isValidLeave(rolls, game.leaves[frameIndex] ?? 0)) return { gameIndex, frameIndex };
    }
  }
  return null;
}

/**
 * Which pin's square sits under (x, y), measured from the rack's top-left corner.
 * Rows are centered under the widest one, matching PinLeaveInput's layout.
 */
export function pinAtPoint(x: number, y: number, pinSize: number, gap: number): number | null {
  const pitch = pinSize + gap;
  const rowIndex = Math.floor(y / pitch);
  const row = PIN_ROWS[rowIndex];
  if (!row || y - rowIndex * pitch > pinSize) return null;

  const rackWidth = PIN_ROWS[0].length * pitch - gap;
  const rowWidth = row.length * pitch - gap;
  const rowX = x - (rackWidth - rowWidth) / 2;
  const column = Math.floor(rowX / pitch);
  if (rowX < 0 || column >= row.length || rowX - column * pitch > pinSize) return null;
  return row[column];
}
