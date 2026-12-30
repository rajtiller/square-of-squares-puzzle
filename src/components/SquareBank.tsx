import type { RefObject } from "react";
import type { MaxSize, Square } from "../types/Square";
import { getSquareColor } from "../utils/squareUtils";

interface SquareBankProps {
  bankRef: RefObject<HTMLDivElement | null>;
  maxSize: MaxSize;
  squares: Square[];
  draggedSquareId?: string;
  isReturnTarget: boolean;
  onPointerDown: (
    square: Square,
    e: React.PointerEvent<HTMLButtonElement>
  ) => void;
}

export const SquareBank = ({
  bankRef,
  maxSize,
  squares,
  draggedSquareId,
  isReturnTarget,
  onPointerDown,
}: SquareBankProps) => {
  const availableSquares = squares.filter(
    (sq) => !sq.placed && sq.id !== draggedSquareId
  );

  // Preserve slots for every size maxSize..1 so layout never jumps while dragging
  const sizes = Array.from({ length: maxSize }, (_, i) => maxSize - i);

  const squareCounts = new Map<number, number>();
  availableSquares.forEach((sq) => {
    squareCounts.set(sq.size, (squareCounts.get(sq.size) || 0) + 1);
  });

  const allPlaced = availableSquares.length === 0;

  return (
    <div
      ref={bankRef}
      className={`square-bank${isReturnTarget ? " return-target" : ""}`}
      data-max-size={maxSize}
    >
      <h3>
        {isReturnTarget
          ? "Drop to return"
          : `Reserve (${availableSquares.length} left)`}
      </h3>
      {allPlaced && !draggedSquareId ? (
        <div className="no-squares" aria-live="polite">
          ✓ All placed
        </div>
      ) : (
        <div className="squares-grid">
          {sizes.map((size) => {
            const count = squareCounts.get(size) || 0;
            const exampleSquare = availableSquares.find(
              (sq) => sq.size === size
            );
            // Proportional swatch between 14px (1x1) and 42px (maxSize)
            const swatchSize = Math.round(
              14 + ((size - 1) / Math.max(1, maxSize - 1)) * 28
            );

            return (
              <button
                key={size}
                type="button"
                className={`square-card${count === 0 ? " empty" : ""}${
                  draggedSquareId && exampleSquare?.id === draggedSquareId
                    ? " active"
                    : ""
                }`}
                disabled={count === 0}
                data-size={size}
                data-count={count}
                aria-label={`${size} by ${size} square, ${count} remaining`}
                onPointerDown={(e) => {
                  if (exampleSquare) onPointerDown(exampleSquare, e);
                }}
              >
                <span className="square-swatch-wrap">
                  <span
                    className="square-item"
                    style={{
                      width: swatchSize,
                      height: swatchSize,
                      backgroundColor:
                        count > 0 ? getSquareColor(size) : "#d4d4d4",
                    }}
                  />
                </span>
                <span className="square-meta">
                  <span className="square-label">
                    {size}×{size}
                  </span>
                  <span className="square-count">×{count}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
