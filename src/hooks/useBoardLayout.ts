import { useState, useEffect, type RefObject } from "react";

export interface BoardLayout {
  cellSize: number;
  gridPixelSize: number;
  isLandscape: boolean;
}

const computeLayout = (
  width: number,
  height: number,
  gridSize: number
): BoardLayout => {
  const isLandscape = width >= 700 || width > height * 1.15;

  const headingHeight = 24;
  let availableGridSide: number;

  if (isLandscape) {
    // Side-by-side: leave comfortable room for the reserve panel + gap
    const gap = width >= 1000 ? 40 : 16;
    const minReserveWidth = width >= 1000 ? 300 : width >= 760 ? 250 : 210;
    const maxW = Math.max(160, width - minReserveWidth - gap);
    const maxH = Math.max(160, height - headingHeight - 8);
    availableGridSide = Math.min(maxW, maxH, 680);
  } else {
    // Stacked: grid on top, reserve below (reserve needs enough room for 2 rows of piece cards)
    const minReserveHeight = height >= 700 ? 185 : 155;
    const gap = 12;
    const maxW = Math.max(160, width);
    const maxH = Math.max(160, height - headingHeight - minReserveHeight - gap);
    availableGridSide = Math.min(maxW, maxH, 600);
  }

  const cellSize = availableGridSide / gridSize;
  return {
    cellSize,
    gridPixelSize: availableGridSide,
    isLandscape,
  };
};

export const useBoardLayout = (
  containerRef: RefObject<HTMLDivElement | null>,
  gridSize: number
): BoardLayout => {
  const [layout, setLayout] = useState<BoardLayout>(() => {
    if (typeof window === "undefined") {
      return computeLayout(1200, 650, gridSize);
    }
    return computeLayout(
      Math.max(300, window.innerWidth - 24),
      Math.max(300, window.innerHeight - 130),
      gridSize
    );
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setLayout(computeLayout(rect.width, rect.height, gridSize));
      }
    };

    update();

    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    observer?.observe(el);
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
    };
  }, [containerRef, gridSize]);

  return layout;
};
