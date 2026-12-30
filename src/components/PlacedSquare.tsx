import type { Square } from "../types/Square";
import { getSquareColor } from "../utils/squareUtils";

interface PlacedSquareProps {
  square: Square;
  cellSize: number;
  isDragging: boolean;
  onPointerDown: (square: Square, e: React.PointerEvent<HTMLDivElement>) => void;
}

export const PlacedSquare = ({
  square,
  cellSize,
  isDragging,
  onPointerDown,
}: PlacedSquareProps) => {
  const pixelSize = square.size * cellSize;
  const label =
    pixelSize >= 32
      ? `${square.size}×${square.size}`
      : pixelSize >= 15
        ? `${square.size}`
        : "";
  const fontSize = Math.max(9, Math.min(13, pixelSize * 0.28));

  return (
    <div
      className={`placed-square${isDragging ? " is-origin" : ""}`}
      data-square-id={square.id}
      data-size={square.size}
      data-x={square.x}
      data-y={square.y}
      onPointerDown={(e) => onPointerDown(square, e)}
      title={`${square.size}×${square.size} at (${square.x}, ${square.y})`}
      style={{
        left: square.x * cellSize,
        top: square.y * cellSize,
        width: pixelSize,
        height: pixelSize,
        fontSize,
        backgroundColor: getSquareColor(square.size),
      }}
    >
      {label}
    </div>
  );
};
