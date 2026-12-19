const PINS = 10;

/** Pin numbers as the bowler sees the rack, back row first. */
export const PIN_ROWS: readonly (readonly number[])[] = [[7, 8, 9, 10], [4, 5, 6], [2, 3], [1]];

/** A leave is valid when it lists exactly the pins the frame's first roll didn't knock down. */
export function isValidLeave(rolls: number[], leave: number[]): boolean {
  if (rolls.length === 0) return false;
  const distinct = new Set(leave);
  if (distinct.size !== leave.length) return false;
  if (leave.some((pin) => !Number.isInteger(pin) || pin < 1 || pin > PINS)) return false;
  return leave.length === PINS - rolls[0];
}

export interface LeaveCheckGame {
  frames: number[][];
  leaves: number[][];
  trackLeaves: boolean;
}

/** The first frame, across all games in order, whose leave doesn't match its first roll. Untracked games are skipped. */
export function findFirstInvalidLeave(games: LeaveCheckGame[]): { gameIndex: number; frameIndex: number } | null {
  for (const [gameIndex, game] of games.entries()) {
    if (!game.trackLeaves) continue;
    for (const [frameIndex, rolls] of game.frames.entries()) {
      if (!isValidLeave(rolls, game.leaves[frameIndex] ?? [])) return { gameIndex, frameIndex };
    }
  }
  return null;
}

export function togglePin(leave: number[], pin: number): number[] {
  return leave.includes(pin) ? leave.filter((p) => p !== pin) : [...leave, pin].sort((a, b) => a - b);
}

export function setPin(leave: number[], pin: number, selected: boolean): number[] {
  return leave.includes(pin) === selected ? leave : togglePin(leave, pin);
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
