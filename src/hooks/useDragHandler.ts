import { useState, useRef, useEffect, useCallback, type RefObject } from "react";
import type { Square } from "../types/Square";
import {
  calculateSnapPosition,
  getReachableLift,
  getTouchLiftOffset,
  isPositionLegal,
} from "../utils/squareUtils";

export type DragOrigin = "bank" | "grid";

export interface ActiveDrag {
  square: Square;
  origin: DragOrigin;
  originX: number;
  originY: number;
  pointerId: number;
  pointerType: string;
  clientX: number;
  clientY: number;
  offsetX: number;
  offsetY: number;
  /** Full lift above the finger for touch; 0 for mouse and pen */
  touchLift: number;
  startX: number;
  startY: number;
  /** False until the pointer really moves, so a tap never changes the puzzle */
  moved: boolean;
  isOverGrid: boolean;
  isOverBank: boolean;
  hoverPosition: { x: number; y: number } | null;
  isLegalPosition: boolean;
}

interface UseDragHandlerProps {
  gridRef: RefObject<HTMLDivElement | null>;
  bankRef: RefObject<HTMLDivElement | null>;
  gridSize: number;
  cellSize: number;
  placedSquares: Square[];
  onPlaceSquare: (squareId: string, x: number, y: number) => void;
  onRemoveSquare: (squareId: string) => void;
}

const DRAG_THRESHOLD_PX = 6;

const isPointInRect = (
  x: number,
  y: number,
  rect: DOMRect,
  pad = 0
): boolean => {
  return (
    x >= rect.left - pad &&
    x <= rect.right + pad &&
    y >= rect.top - pad &&
    y <= rect.bottom + pad
  );
};

export const useDragHandler = ({
  gridRef,
  bankRef,
  gridSize,
  cellSize,
  placedSquares,
  onPlaceSquare,
  onRemoveSquare,
}: UseDragHandlerProps) => {
  const [activeDrag, setActiveDrag] = useState<ActiveDrag | null>(null);

  // Keep latest values in refs for window pointer listeners
  const activeDragRef = useRef<ActiveDrag | null>(null);
  const placedSquaresRef = useRef(placedSquares);
  const gridSizeRef = useRef(gridSize);
  const cellSizeRef = useRef(cellSize);
  const onPlaceRef = useRef(onPlaceSquare);
  const onRemoveRef = useRef(onRemoveSquare);

  useEffect(() => {
    activeDragRef.current = activeDrag;
  }, [activeDrag]);
  useEffect(() => {
    placedSquaresRef.current = placedSquares;
  }, [placedSquares]);
  useEffect(() => {
    gridSizeRef.current = gridSize;
  }, [gridSize]);
  useEffect(() => {
    cellSizeRef.current = cellSize;
  }, [cellSize]);
  useEffect(() => {
    onPlaceRef.current = onPlaceSquare;
  }, [onPlaceSquare]);
  useEffect(() => {
    onRemoveRef.current = onRemoveSquare;
  }, [onRemoveSquare]);

  const computeDragSnapshot = useCallback(
    (
      base: Omit<
        ActiveDrag,
        | "clientX"
        | "clientY"
        | "moved"
        | "isOverGrid"
        | "isOverBank"
        | "hoverPosition"
        | "isLegalPosition"
      >,
      clientX: number,
      clientY: number
    ): ActiveDrag => {
      const gridEl = gridRef.current;
      const bankEl = bankRef.current;
      const curCellSize = cellSizeRef.current;
      const curGridSize = gridSizeRef.current;

      const offsetY =
        base.touchLift > 0 && gridEl
          ? getReachableLift(
              base.touchLift,
              clientY,
              window.innerHeight,
              gridEl.getBoundingClientRect().bottom,
              base.square.size * curCellSize
            )
          : base.offsetY;
      const liftedCenterX = clientX - base.offsetX;
      const liftedCenterY = clientY - offsetY;

      let isOverGrid = false;
      let hoverPosition: { x: number; y: number } | null = null;
      let isLegalPosition = true;

      if (gridEl) {
        const rect = gridEl.getBoundingClientRect();
        // Allow snapping when the piece center is over the grid (with small tolerance)
        const tolerance = Math.max(4, curCellSize * 0.5);
        if (isPointInRect(liftedCenterX, liftedCenterY, rect, tolerance)) {
          isOverGrid = true;
          const relX = clientX - rect.left;
          const relY = clientY - rect.top;
          hoverPosition = calculateSnapPosition(
            relX,
            relY,
            { x: base.offsetX, y: offsetY },
            curCellSize,
            base.square.size,
            curGridSize
          );
          isLegalPosition = isPositionLegal(
            hoverPosition,
            base.square,
            placedSquaresRef.current,
            curGridSize
          );
        }
      }

      let isOverBank = false;
      if (!isOverGrid && bankEl) {
        const bankRect = bankEl.getBoundingClientRect();
        if (isPointInRect(clientX, clientY, bankRect, 8)) {
          isOverBank = true;
        }
      }

      return {
        ...base,
        offsetY,
        moved: false,
        clientX,
        clientY,
        isOverGrid,
        isOverBank,
        hoverPosition,
        isLegalPosition,
      };
    },
    [gridRef, bankRef]
  );

  const finishDrag = useCallback((cancel: boolean) => {
    const drag = activeDragRef.current;
    if (!drag) return;

    activeDragRef.current = null;
    setActiveDrag(null);

    if (cancel || !drag.moved) {
      // Cancelled drags and plain taps never mutate puzzle state
      return;
    }

    if (drag.isOverGrid && drag.hoverPosition) {
      if (drag.isLegalPosition) {
        onPlaceRef.current(
          drag.square.id,
          drag.hoverPosition.x,
          drag.hoverPosition.y
        );
      }
      // If illegal overlap on the grid: placed piece stays at its original cell;
      // reserve piece stays in reserve.
      return;
    }

    if (drag.origin === "grid") {
      // Dragged off the grid (into reserve or outside board) -> return to reserve
      onRemoveRef.current(drag.square.id);
    }
  }, []);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const drag = activeDragRef.current;
      if (!drag || e.pointerId !== drag.pointerId) return;

      e.preventDefault();
      const next = computeDragSnapshot(
        {
          square: drag.square,
          origin: drag.origin,
          originX: drag.originX,
          originY: drag.originY,
          pointerId: drag.pointerId,
          pointerType: drag.pointerType,
          offsetX: drag.offsetX,
          offsetY: drag.offsetY,
          touchLift: drag.touchLift,
          startX: drag.startX,
          startY: drag.startY,
        },
        e.clientX,
        e.clientY
      );
      next.moved =
        drag.moved ||
        Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) >=
          DRAG_THRESHOLD_PX;
      activeDragRef.current = next;
      setActiveDrag(next);
    };

    const handlePointerUp = (e: PointerEvent) => {
      const drag = activeDragRef.current;
      if (!drag || e.pointerId !== drag.pointerId) return;
      finishDrag(false);
    };

    const handlePointerCancel = (e: PointerEvent) => {
      const drag = activeDragRef.current;
      if (!drag || e.pointerId !== drag.pointerId) return;
      finishDrag(true);
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: false,
    });
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerCancel);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerCancel);
    };
  }, [computeDragSnapshot, finishDrag]);

  const startDrag = useCallback(
    (
      square: Square,
      origin: DragOrigin,
      e: React.PointerEvent<HTMLElement>
    ) => {
      // Only primary mouse button initiates drag; allow all touch and pen contacts
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (activeDragRef.current) return;

      e.preventDefault();
      e.stopPropagation();

      const piecePixelSize = square.size * cellSizeRef.current;
      let offsetX = 0;
      let offsetY = 0;

      if (e.pointerType === "touch") {
        // Lift the piece above the finger so the finger never hides where it lands
        offsetX = 0;
        offsetY = getTouchLiftOffset(piecePixelSize);
      } else if (origin === "grid") {
        // Preserve grab point offset relative to the center of the placed square
        const rect = e.currentTarget.getBoundingClientRect();
        offsetX = e.clientX - (rect.left + rect.width / 2);
        offsetY = e.clientY - (rect.top + rect.height / 2);
      }

      const next = computeDragSnapshot(
        {
          square,
          origin,
          originX: square.x,
          originY: square.y,
          pointerId: e.pointerId,
          pointerType: e.pointerType,
          offsetX,
          offsetY,
          touchLift: e.pointerType === "touch" ? offsetY : 0,
          startX: e.clientX,
          startY: e.clientY,
        },
        e.clientX,
        e.clientY
      );

      activeDragRef.current = next;
      setActiveDrag(next);
    },
    [computeDragSnapshot]
  );

  const handleBankPointerDown = useCallback(
    (square: Square, e: React.PointerEvent<HTMLElement>) => {
      startDrag(square, "bank", e);
    },
    [startDrag]
  );

  const handlePlacedPointerDown = useCallback(
    (square: Square, e: React.PointerEvent<HTMLElement>) => {
      startDrag(square, "grid", e);
    },
    [startDrag]
  );

  const cancelDrag = useCallback(() => {
    finishDrag(true);
  }, [finishDrag]);

  return {
    activeDrag,
    draggedSquare: activeDrag?.square ?? null,
    hoverPosition: activeDrag?.hoverPosition ?? null,
    isLegalPosition: activeDrag?.isLegalPosition ?? true,
    handleBankPointerDown,
    handlePlacedPointerDown,
    cancelDrag,
  };
};
