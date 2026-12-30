import type { Square, MaxSize } from "../types/Square";

export const initializeSquares = (maxSize: MaxSize): Square[] => {
  const newSquares: Square[] = [];

  for (let size = maxSize; size >= 1; size--) {
    for (let i = 0; i < size; i++) {
      newSquares.push({
        id: `${size}-${i}`,
        size,
        x: -1,
        y: -1,
        placed: false,
      });
    }
  }

  return newSquares;
};

export const getSquareColor = (size: number): string => {
  return `hsl(${(size * 40) % 360}, 70%, 60%)`;
};

export const calculateSnapPosition = (
  pointerX: number,
  pointerY: number,
  dragOffset: { x: number; y: number },
  cellSize: number,
  squareSize: number,
  gridSize: number
): { x: number; y: number } => {
  // Center is where we want the square's center to be
  const centerX = pointerX - dragOffset.x;
  const centerY = pointerY - dragOffset.y;

  // Calculate top-left based on center
  const topLeftX = centerX - (squareSize * cellSize) / 2;
  const topLeftY = centerY - (squareSize * cellSize) / 2;

  // Snap to grid
  const gridX = Math.round(topLeftX / cellSize);
  const gridY = Math.round(topLeftY / cellSize);

  // Ensure square stays within bounds
  const boundedX = Math.max(0, Math.min(gridX, gridSize - squareSize));
  const boundedY = Math.max(0, Math.min(gridY, gridSize - squareSize));

  return { x: boundedX, y: boundedY };
};

export const isWithinBounds = (
  position: { x: number; y: number },
  squareSize: number,
  gridSize: number
): boolean => {
  return (
    position.x >= 0 &&
    position.y >= 0 &&
    position.x + squareSize <= gridSize &&
    position.y + squareSize <= gridSize
  );
};

export const doSquaresOverlap = (
  posA: { x: number; y: number },
  sizeA: number,
  posB: { x: number; y: number },
  sizeB: number
): boolean => {
  const noOverlapX = posA.x + sizeA <= posB.x || posA.x >= posB.x + sizeB;
  const noOverlapY = posA.y + sizeA <= posB.y || posA.y >= posB.y + sizeB;
  return !noOverlapX && !noOverlapY;
};

export const isPositionLegal = (
  position: { x: number; y: number },
  square: Square,
  placedSquares: Square[],
  gridSize?: number
): boolean => {
  if (
    gridSize !== undefined &&
    !isWithinBounds(position, square.size, gridSize)
  ) {
    return false;
  }

  // Check if the square would overlap with any placed squares
  for (const placed of placedSquares) {
    // Skip checking against itself
    if (placed.id === square.id) continue;

    if (doSquaresOverlap(position, square.size, placed, placed.size)) {
      return false;
    }
  }

  return true;
};

export const isPuzzleSolved = (
  squares: Square[],
  gridSize: number
): boolean => {
  if (squares.length === 0) return false;

  const placed: Square[] = [];
  let totalArea = 0;

  for (const sq of squares) {
    if (!sq.placed) return false;
    if (!isWithinBounds(sq, sq.size, gridSize)) return false;

    for (const other of placed) {
      if (doSquaresOverlap(sq, sq.size, other, other.size)) {
        return false;
      }
    }

    placed.push(sq);
    totalArea += sq.size * sq.size;
  }

  return totalArea === gridSize * gridSize;
};

export const getTouchLiftOffset = (piecePixelSize: number): number => {
  // Keep the entire piece (and target footprint) visible above the finger
  return Math.min(104, Math.max(52, piecePixelSize / 2 + 28));
};

/**
 * The lift shrinks smoothly near the bottom of the screen, so a finger can still
 * reach the bottom row when there is no room for it below the grid.
 */
export const getReachableLift = (
  lift: number,
  fingerY: number,
  viewportHeight: number,
  gridBottom: number,
  piecePixelSize: number
): number => {
  const lowestFinger = viewportHeight - 16;
  const lowestCenter = gridBottom - piecePixelSize / 2;
  const liftAtBottom = Math.max(0, lowestFinger - lowestCenter);
  if (liftAtBottom >= lift) return lift;
  const zone = lift * 2;
  const progress = (fingerY - (lowestFinger - zone)) / zone;
  return lift + (liftAtBottom - lift) * Math.min(1, Math.max(0, progress));
};
