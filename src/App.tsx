import { useMemo, useRef } from "react";
import { Controls } from "./components/Controls";
import { SquareBank } from "./components/SquareBank";
import { PuzzleGrid } from "./components/PuzzleGrid";
import { DragOverlay } from "./components/DragOverlay";
import { usePuzzle } from "./hooks/usePuzzle";
import { useDragHandler } from "./hooks/useDragHandler";
import { useBoardLayout } from "./hooks/useBoardLayout";
import { getGridSize } from "./constants/puzzleConfig";
import { isPuzzleSolved } from "./utils/squareUtils";
import "./App.css";

function App() {
  const {
    maxSize,
    squares,
    placeSquare,
    removeSquare,
    resetPuzzle,
    toggleMode,
  } = usePuzzle(8);

  const containerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const bankRef = useRef<HTMLDivElement>(null);

  const gridSize = getGridSize(maxSize);
  const { cellSize, gridPixelSize, isLandscape } = useBoardLayout(
    containerRef,
    gridSize
  );

  const placedSquares = useMemo(
    () => squares.filter((sq) => sq.placed),
    [squares]
  );

  const isSolved = useMemo(
    () => isPuzzleSolved(squares, gridSize),
    [squares, gridSize]
  );

  const {
    activeDrag,
    draggedSquare,
    hoverPosition,
    isLegalPosition,
    handleBankPointerDown,
    handlePlacedPointerDown,
    cancelDrag,
  } = useDragHandler({
    gridRef,
    bankRef,
    gridSize,
    cellSize,
    placedSquares,
    onPlaceSquare: placeSquare,
    onRemoveSquare: removeSquare,
  });

  const handleReset = () => {
    cancelDrag();
    resetPuzzle();
  };

  const handleToggleMode = () => {
    cancelDrag();
    toggleMode();
  };

  const isReturnTarget = Boolean(
    activeDrag && activeDrag.origin === "grid" && !activeDrag.isOverGrid
  );

  return (
    <div className={`app${activeDrag ? " is-dragging" : ""}`}>
      <header className="app-header">
        <div className="header-text">
          <h1>Square of Squares</h1>
          <p className="how-to-play">
            Drag squares to fill the grid without overlapping. Drag off to
            return.
          </p>
        </div>

        <Controls
          maxSize={maxSize}
          gridSize={gridSize}
          placedCount={placedSquares.length}
          totalCount={squares.length}
          onToggleMode={handleToggleMode}
          onReset={handleReset}
        />
      </header>

      {isSolved && (
        <div className="solved-banner" role="status" aria-live="polite">
          Solved! All {squares.length} squares perfectly fill the {gridSize}×
          {gridSize} grid.
        </div>
      )}

      <main
        ref={containerRef}
        className={`puzzle-container${isLandscape ? " landscape" : " portrait"}`}
      >
        <PuzzleGrid
          gridRef={gridRef}
          gridSize={gridSize}
          cellSize={cellSize}
          gridPixelSize={gridPixelSize}
          squares={squares}
          draggedSquare={draggedSquare}
          hoverPosition={hoverPosition}
          isLegalPosition={isLegalPosition}
          isSolved={isSolved}
          onPlacedSquarePointerDown={handlePlacedPointerDown}
        />

        <SquareBank
          bankRef={bankRef}
          maxSize={maxSize}
          squares={squares}
          draggedSquareId={draggedSquare?.id}
          isReturnTarget={isReturnTarget}
          onPointerDown={handleBankPointerDown}
        />
      </main>

      <DragOverlay activeDrag={activeDrag} cellSize={cellSize} />
    </div>
  );
}

export default App;
