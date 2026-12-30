import type { ActiveDrag } from "../hooks/useDragHandler";
import { getSquareColor } from "../utils/squareUtils";

interface DragOverlayProps {
  activeDrag: ActiveDrag | null;
  cellSize: number;
}

export const DragOverlay = ({ activeDrag, cellSize }: DragOverlayProps) => {
  if (!activeDrag) return null;

  const {
    square,
    clientX,
    clientY,
    offsetX,
    offsetY,
    isOverGrid,
    hoverPosition,
    isLegalPosition,
    pointerType,
  } = activeDrag;

  const pieceSize = square.size * cellSize;
  const centerX = clientX - offsetX;
  const centerY = clientY - offsetY;
  const color =
    isOverGrid && !isLegalPosition ? "#ff4444" : getSquareColor(square.size);

  // For touch, show a crisp lifted badge so even 1x1 pieces are unmistakable above the finger
  const showBadge = pointerType === "touch" || pieceSize < 26;

  return (
    <div className="drag-overlay" aria-hidden="true">
      <div
        className="drag-ghost"
        style={{
          left: centerX - pieceSize / 2,
          top: centerY - pieceSize / 2,
          width: pieceSize,
          height: pieceSize,
          backgroundColor: color,
          borderColor: isOverGrid && !isLegalPosition ? "#cc0000" : "#222",
          fontSize: Math.max(9, Math.min(13, pieceSize * 0.3)),
        }}
      >
        {pieceSize >= 24 ? `${square.size}×${square.size}` : ""}
      </div>
      {showBadge && (
        <div
          className={`drag-badge${isOverGrid && !isLegalPosition ? " illegal" : ""}`}
          style={{
            left: centerX,
            top: Math.max(18, centerY - pieceSize / 2 - 22),
          }}
        >
          {square.size}×{square.size}
          {isOverGrid && hoverPosition
            ? ` (${hoverPosition.x}, ${hoverPosition.y})`
            : ""}
        </div>
      )}
    </div>
  );
};
