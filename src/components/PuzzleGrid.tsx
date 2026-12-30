import { useMemo, type RefObject } from "react";
import type { Square } from "../types/Square";
import { PlacedSquare } from "./PlacedSquare";
import { getSquareColor } from "../utils/squareUtils";

const DRAG_SCALE = 0.7;

interface PuzzleGridProps {
  gridRef: RefObject<HTMLDivElement | null>;
  gridSize: number;
  cellSize: number;
  gridPixelSize: number;
  squares: Square[];
  draggedSquare: Square | null;
  hoverPosition: { x: number; y: number } | null;
  isLegalPosition: boolean;
  isSolved: boolean;
  onPlacedSquarePointerDown: (
    square: Square,
    e: React.PointerEvent<HTMLDivElement>
  ) => void;
}

export const PuzzleGrid = ({
  gridRef,
  gridSize,
  cellSize,
  gridPixelSize,
  squares,
  draggedSquare,
  hoverPosition,
  isLegalPosition,
  isSolved,
  onPlacedSquarePointerDown,
}: PuzzleGridProps) => {
  const placedSquares = squares.filter((sq) => sq.placed);

  // Build crisp vector gridlines so every cell is mathematically identical at any size
  const gridLinePaths = useMemo(() => {
    const lines: string[] = [];
    for (let i = 1; i < gridSize; i++) {
      lines.push(`M${i} 0V${gridSize}`);
      lines.push(`M0 ${i}H${gridSize}`);
    }
    return lines.join(" ");
  }, [gridSize]);

  return (
    <div className="grid-container">
      <h3>
        Target Grid ({gridSize}×{gridSize})
      </h3>
      <div
        ref={gridRef}
        className={`grid${isSolved ? " solved" : ""}`}
        data-grid-size={gridSize}
        style={{
          width: gridPixelSize,
          height: gridPixelSize,
        }}
      >
        <svg
          className="grid-lines"
          viewBox={`0 0 ${gridSize} ${gridSize}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d={gridLinePaths} stroke="#ddd" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>

        {placedSquares.map((square) => (
          <PlacedSquare
            key={square.id}
            square={square}
            cellSize={cellSize}
            isDragging={draggedSquare?.id === square.id}
            onPointerDown={onPlacedSquarePointerDown}
          />
        ))}

        {/* Hover preview */}
        {draggedSquare && hoverPosition && (
          <div
            className={`hover-preview${isLegalPosition ? "" : " illegal"}`}
            data-hover-x={hoverPosition.x}
            data-hover-y={hoverPosition.y}
            data-legal={isLegalPosition}
            style={{
              left: hoverPosition.x * cellSize,
              top: hoverPosition.y * cellSize,
              width: draggedSquare.size * cellSize,
              height: draggedSquare.size * cellSize,
              backgroundColor: isLegalPosition
                ? getSquareColor(draggedSquare.size)
                : "#ff4444",
              border: isLegalPosition
                ? "2px dashed #333"
                : "2px dashed #cc0000",
            }}
          >
            {/* Inner square at 70% centered */}
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                transform: "translate(-50%, -50%)",
                width: `${draggedSquare.size * cellSize * DRAG_SCALE}px`,
                height: `${draggedSquare.size * cellSize * DRAG_SCALE}px`,
                backgroundColor: isLegalPosition
                  ? getSquareColor(draggedSquare.size)
                  : "#ff4444",
                opacity: 0.85,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};
