import type { MaxSize } from "../types/Square";

interface ControlsProps {
  maxSize: MaxSize;
  gridSize: number;
  placedCount: number;
  totalCount: number;
  onToggleMode: () => void;
  onReset: () => void;
}

export const Controls = ({
  maxSize,
  gridSize,
  placedCount,
  totalCount,
  onToggleMode,
  onReset,
}: ControlsProps) => {
  return (
    <div className="controls">
      <div className="grid-info">
        <strong>Mode:</strong> {maxSize}×{maxSize} → {gridSize}×{gridSize}
        <span className="placed-count">
          {" "}
          ({placedCount}/{totalCount})
        </span>
      </div>
      <button type="button" onClick={onToggleMode} className="control-btn">
        Switch to {maxSize === 8 ? "9×9" : "8×8"}
      </button>
      <button type="button" onClick={onReset} className="control-btn">
        Reset
      </button>
    </div>
  );
};
