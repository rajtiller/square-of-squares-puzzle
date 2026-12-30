import { useState, useCallback } from "react";
import type { Square, MaxSize } from "../types/Square";
import { initializeSquares } from "../utils/squareUtils";

export const usePuzzle = (initialMaxSize: MaxSize = 8) => {
  const [maxSize, setMaxSize] = useState<MaxSize>(initialMaxSize);
  const [squares, setSquares] = useState<Square[]>(() =>
    initializeSquares(initialMaxSize)
  );

  const placeSquare = useCallback((squareId: string, x: number, y: number) => {
    setSquares((prev) =>
      prev.map((sq) =>
        sq.id === squareId ? { ...sq, x, y, placed: true } : sq
      )
    );
  }, []);

  const removeSquare = useCallback((squareId: string) => {
    setSquares((prev) =>
      prev.map((sq) =>
        sq.id === squareId ? { ...sq, x: -1, y: -1, placed: false } : sq
      )
    );
  }, []);

  const resetPuzzle = useCallback(() => {
    setSquares((prev) =>
      prev.map((sq) => ({ ...sq, x: -1, y: -1, placed: false }))
    );
  }, []);

  const toggleMode = useCallback(() => {
    setMaxSize((prev) => {
      const next: MaxSize = prev === 8 ? 9 : 8;
      setSquares(initializeSquares(next));
      return next;
    });
  }, []);

  return {
    maxSize,
    squares,
    placeSquare,
    removeSquare,
    resetPuzzle,
    toggleMode,
  };
};
