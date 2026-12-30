import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  initializeSquares,
  calculateSnapPosition,
  isWithinBounds,
  doSquaresOverlap,
  isPositionLegal,
  isPuzzleSolved,
  getReachableLift,
  getTouchLiftOffset,
} from "../src/utils/squareUtils.ts";
import type { Square } from "../src/types/Square.ts";

// Verified exact solution for mode 8 (36x36 grid, 36 pieces)
const MODE_8_SOLUTION = [
  { size: 8, x: 0, y: 0 }, { size: 8, x: 8, y: 0 }, { size: 8, x: 16, y: 0 },
  { size: 8, x: 24, y: 0 }, { size: 4, x: 32, y: 0 }, { size: 4, x: 32, y: 4 },
  { size: 8, x: 0, y: 8 }, { size: 8, x: 8, y: 8 }, { size: 8, x: 16, y: 8 },
  { size: 6, x: 24, y: 8 }, { size: 6, x: 30, y: 8 }, { size: 5, x: 24, y: 14 },
  { size: 7, x: 29, y: 14 }, { size: 6, x: 0, y: 16 }, { size: 3, x: 6, y: 16 },
  { size: 8, x: 9, y: 16 }, { size: 7, x: 17, y: 16 }, { size: 3, x: 6, y: 19 },
  { size: 5, x: 24, y: 19 }, { size: 7, x: 29, y: 21 }, { size: 7, x: 0, y: 22 },
  { size: 2, x: 7, y: 22 }, { size: 1, x: 17, y: 23 }, { size: 6, x: 18, y: 23 },
  { size: 6, x: 7, y: 24 }, { size: 5, x: 13, y: 24 }, { size: 5, x: 24, y: 24 },
  { size: 3, x: 29, y: 28 }, { size: 4, x: 32, y: 28 }, { size: 7, x: 0, y: 29 },
  { size: 7, x: 13, y: 29 }, { size: 7, x: 20, y: 29 }, { size: 2, x: 27, y: 29 },
  { size: 6, x: 7, y: 30 }, { size: 5, x: 27, y: 31 }, { size: 4, x: 32, y: 32 },
];

// Verified exact solution for mode 9 (45x45 grid, 45 pieces)
const MODE_9_SOLUTION = [
  { size: 8, x: 0, y: 0 }, { size: 2, x: 8, y: 0 }, { size: 4, x: 10, y: 0 },
  { size: 9, x: 14, y: 0 }, { size: 7, x: 23, y: 0 }, { size: 9, x: 30, y: 0 },
  { size: 6, x: 39, y: 0 }, { size: 2, x: 8, y: 2 }, { size: 6, x: 8, y: 4 },
  { size: 3, x: 39, y: 6 }, { size: 3, x: 42, y: 6 }, { size: 7, x: 23, y: 7 },
  { size: 8, x: 0, y: 8 }, { size: 9, x: 14, y: 9 }, { size: 8, x: 30, y: 9 },
  { size: 7, x: 38, y: 9 }, { size: 6, x: 8, y: 10 }, { size: 7, x: 23, y: 14 },
  { size: 7, x: 38, y: 16 }, { size: 8, x: 0, y: 16 }, { size: 6, x: 8, y: 16 },
  { size: 8, x: 30, y: 17 }, { size: 4, x: 14, y: 18 }, { size: 5, x: 18, y: 18 },
  { size: 7, x: 23, y: 21 }, { size: 5, x: 8, y: 22 }, { size: 5, x: 13, y: 22 },
  { size: 5, x: 18, y: 23 }, { size: 7, x: 38, y: 23 }, { size: 8, x: 0, y: 24 },
  { size: 3, x: 30, y: 25 }, { size: 5, x: 33, y: 25 }, { size: 9, x: 8, y: 27 },
  { size: 1, x: 17, y: 27 }, { size: 8, x: 17, y: 28 }, { size: 8, x: 25, y: 28 },
  { size: 6, x: 33, y: 30 }, { size: 6, x: 39, y: 30 }, { size: 4, x: 0, y: 32 },
  { size: 4, x: 4, y: 32 }, { size: 9, x: 0, y: 36 }, { size: 9, x: 9, y: 36 },
  { size: 9, x: 18, y: 36 }, { size: 9, x: 27, y: 36 }, { size: 9, x: 36, y: 36 },
];

const applySolution = (
  maxSize: 8 | 9,
  solution: { size: number; x: number; y: number }[]
): Square[] => {
  const squares = initializeSquares(maxSize);
  const bySize = new Map<number, Square[]>();
  for (const sq of squares) {
    const list = bySize.get(sq.size) ?? [];
    list.push(sq);
    bySize.set(sq.size, list);
  }
  for (const placement of solution) {
    const list = bySize.get(placement.size);
    const sq = list?.pop();
    assert.ok(sq, `Missing piece of size ${placement.size}`);
    sq.x = placement.x;
    sq.y = placement.y;
    sq.placed = true;
  }
  return squares;
};

describe("initializeSquares", () => {
  it("creates k copies of each kxk square for mode 8 and mode 9", () => {
    const sq8 = initializeSquares(8);
    assert.equal(sq8.length, 36);
    assert.equal(
      sq8.reduce((sum, s) => sum + s.size * s.size, 0),
      36 * 36
    );
    assert.ok(sq8.every((s) => !s.placed && s.x === -1 && s.y === -1));

    const sq9 = initializeSquares(9);
    assert.equal(sq9.length, 45);
    assert.equal(
      sq9.reduce((sum, s) => sum + s.size * s.size, 0),
      45 * 45
    );
  });
});

describe("placing and snapping", () => {
  it("snaps piece center to nearest grid cell and clamps to bounds", () => {
    const cellSize = 10;
    // 4x4 piece centered at (41, 59) -> topLeft (21, 39) -> cell (2, 4)
    assert.deepEqual(
      calculateSnapPosition(41, 59, { x: 0, y: 0 }, cellSize, 4, 36),
      { x: 2, y: 4 }
    );

    // Respects drag offset
    assert.deepEqual(
      calculateSnapPosition(41, 109, { x: 0, y: 50 }, cellSize, 4, 36),
      { x: 2, y: 4 }
    );

    // Clamps negative positions to 0
    assert.deepEqual(
      calculateSnapPosition(-10, -10, { x: 0, y: 0 }, cellSize, 4, 36),
      { x: 0, y: 0 }
    );

    // Clamps bottom-right overflow to gridSize - squareSize
    assert.deepEqual(
      calculateSnapPosition(500, 500, { x: 0, y: 0 }, cellSize, 8, 36),
      { x: 28, y: 28 }
    );
  });

  it("checks bounds properly", () => {
    assert.equal(isWithinBounds({ x: 0, y: 0 }, 8, 36), true);
    assert.equal(isWithinBounds({ x: 28, y: 28 }, 8, 36), true);
    assert.equal(isWithinBounds({ x: 29, y: 0 }, 8, 36), false);
    assert.equal(isWithinBounds({ x: 0, y: 29 }, 8, 36), false);
    assert.equal(isWithinBounds({ x: -1, y: 0 }, 1, 36), false);
  });

  it("lifts touch drags enough that the finger sits below the piece", () => {
    for (const size of [1, 2, 4, 8, 9]) {
      const piecePx = size * 10;
      const lift = getTouchLiftOffset(piecePx);
      assert.ok(lift >= 52, `Expected lift >= 52 for size ${size}, got ${lift}`);
    }
  });

  it("lets a finger reach the bottom row on a short screen", () => {
    const viewport = 390;
    const gridBottom = 380;
    for (const piecePx of [8.7, 35, 70]) {
      const lift = getTouchLiftOffset(piecePx);
      const center = (y: number) =>
        y - getReachableLift(lift, y, viewport, gridBottom, piecePx);
      // Within half a cell of the bottom row, which snaps into it
      assert.ok(center(viewport - 16) >= gridBottom - piecePx / 2 - 4);
      assert.equal(center(100), 100 - lift);
      for (let y = 1; y < viewport; y++) assert.ok(center(y) > center(y - 1));
    }
    // Plenty of room below the grid: the lift never changes
    assert.equal(getReachableLift(52, 840, 844, 480, 10), 52);
  });
});

describe("overlap detection", () => {
  it("allows edge-touching and corner-touching squares", () => {
    assert.equal(doSquaresOverlap({ x: 0, y: 0 }, 4, { x: 4, y: 0 }, 4), false);
    assert.equal(doSquaresOverlap({ x: 0, y: 0 }, 4, { x: 0, y: 4 }, 4), false);
    assert.equal(doSquaresOverlap({ x: 0, y: 0 }, 4, { x: 4, y: 4 }, 4), false);
  });

  it("detects overlapping squares", () => {
    assert.equal(doSquaresOverlap({ x: 0, y: 0 }, 4, { x: 3, y: 3 }, 2), true);
    assert.equal(doSquaresOverlap({ x: 2, y: 2 }, 5, { x: 3, y: 3 }, 2), true);
    assert.equal(doSquaresOverlap({ x: 0, y: 0 }, 1, { x: 0, y: 0 }, 1), true);
  });

  it("ignores itself when checking legality of moving a placed square", () => {
    const sqA: Square = { id: "4-0", size: 4, x: 2, y: 2, placed: true };
    const sqB: Square = { id: "3-0", size: 3, x: 10, y: 10, placed: true };
    const placed = [sqA, sqB];

    // Moving sqA slightly onto its own old footprint is legal
    assert.equal(isPositionLegal({ x: 3, y: 3 }, sqA, placed, 36), true);
    // Moving sqA onto sqB is illegal
    assert.equal(isPositionLegal({ x: 8, y: 8 }, sqA, placed, 36), false);
    // Out of bounds is illegal when gridSize is provided
    assert.equal(isPositionLegal({ x: 33, y: 0 }, sqA, placed, 36), false);
  });
});

describe("finished check", () => {
  it("returns false for empty or partial boards", () => {
    const empty = initializeSquares(8);
    assert.equal(isPuzzleSolved(empty, 36), false);

    empty[0].x = 0;
    empty[0].y = 0;
    empty[0].placed = true;
    assert.equal(isPuzzleSolved(empty, 36), false);
  });

  it("returns false when all pieces are placed but overlap", () => {
    const squares = applySolution(8, MODE_8_SOLUTION);
    // Move the 1x1 onto an existing square
    const one = squares.find((s) => s.size === 1)!;
    one.x = 0;
    one.y = 0;
    assert.equal(isPuzzleSolved(squares, 36), false);
  });

  it("returns false when a piece is placed out of bounds", () => {
    const squares = applySolution(8, MODE_8_SOLUTION);
    const one = squares.find((s) => s.size === 1)!;
    one.x = 36;
    one.y = 0;
    assert.equal(isPuzzleSolved(squares, 36), false);
  });

  it("returns true for the verified mode 8 (36x36) solution", () => {
    const squares = applySolution(8, MODE_8_SOLUTION);
    assert.equal(isPuzzleSolved(squares, 36), true);
  });

  it("returns true for the verified mode 9 (45x45) solution", () => {
    const squares = applySolution(9, MODE_9_SOLUTION);
    assert.equal(isPuzzleSolved(squares, 45), true);
  });
});
