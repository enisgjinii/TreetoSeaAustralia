"use client";

import { Html, Line } from "@react-three/drei";
import type { BoardDimensions } from "@/features/surfboard/types";
import { formatFeetInches } from "@/lib/utils";

export interface SizeAnnotationBoard {
  lengthIn: number;
  dims: BoardDimensions;
  x: number;
  /** Vertical centre of the board, so the lines follow the floor line. */
  y: number;
}

const INK = "#5f676a";
const LINE = { color: INK, lineWidth: 1, transparent: true, opacity: 0.45 } as const;

function Label({ position, children }: { position: [number, number, number]; children: string }) {
  return (
    <Html position={position} center style={{ pointerEvents: "none" }} zIndexRange={[10, 0]}>
      <span className="whitespace-nowrap rounded-full bg-[color-mix(in_srgb,var(--surface)_82%,transparent)] px-1.5 py-[3px] text-[9px] font-medium leading-none tabular-nums text-[var(--text)] shadow-[0_1px_2px_rgba(0,0,0,0.06)] backdrop-blur-[2px]">
        {children}
      </span>
    </Html>
  );
}

/** Every board's tail sits on this height; used for the floor line. */
function groundLine(boards: SizeAnnotationBoard[]) {
  return Math.min(...boards.map((board) => board.y - board.dims.lengthM / 2)) + 0.002;
}

/**
 * Quiet dimension lines for the size line-up: every board is measured along its
 * length, and the selected one also carries its width and thickness.
 */
export function SizeAnnotations({
  boards,
  selectedLengthIn,
}: {
  boards: SizeAnnotationBoard[];
  selectedLengthIn: number;
}) {
  return (
    <group>
      {/* One floor line to show every board standing on the same ground. */}
      {boards.length > 1 && (
        <Line
          points={[
            [
              Math.min(...boards.map((b) => b.x - b.dims.widthM / 2)) - 0.16,
              groundLine(boards),
              0.01,
            ],
            [
              Math.max(...boards.map((b) => b.x + b.dims.widthM / 2)) + 0.16,
              groundLine(boards),
              0.01,
            ],
          ]}
          {...LINE}
          opacity={0.3}
        />
      )}
      {boards.map((board) => {
        const halfLength = board.dims.lengthM / 2;
        const halfWidth = board.dims.widthM / 2;
        const halfThickness = board.dims.thicknessM / 2;
        const tail = board.y - halfLength;
        const nose = board.y + halfLength;
        const railX = board.x - halfWidth - 0.085;
        const selected = board.lengthIn === selectedLengthIn;

        return (
          <group key={board.lengthIn}>
            {/* Height: a hairline down the length of the board. */}
            <Line
              points={[
                [railX, tail, 0],
                [railX, nose, 0],
              ]}
              {...LINE}
            />
            <Line
              points={[
                [railX - 0.032, tail, 0],
                [railX + 0.032, tail, 0],
              ]}
              {...LINE}
            />
            <Line
              points={[
                [railX - 0.032, nose, 0],
                [railX + 0.032, nose, 0],
              ]}
              {...LINE}
            />
            <Label position={[railX, nose + 0.085, 0]}>{formatFeetInches(board.lengthIn)}</Label>

            {selected && (
              <>
                {/* Width: across the wide point, just off the deck. */}
                <Line
                  points={[
                    [board.x - halfWidth, board.y, halfThickness + 0.02],
                    [board.x + halfWidth, board.y, halfThickness + 0.02],
                  ]}
                  {...LINE}
                />
                <Line
                  points={[
                    [board.x - halfWidth, board.y - 0.028, halfThickness + 0.02],
                    [board.x - halfWidth, board.y + 0.028, halfThickness + 0.02],
                  ]}
                  {...LINE}
                />
                <Line
                  points={[
                    [board.x + halfWidth, board.y - 0.028, halfThickness + 0.02],
                    [board.x + halfWidth, board.y + 0.028, halfThickness + 0.02],
                  ]}
                  {...LINE}
                />
                <Label position={[board.x, board.y + 0.075, halfThickness + 0.02]}>
                  {`${board.dims.widthIn.toFixed(1)}"`}
                </Label>

                {/* Depth: the rail thickness at the tail. */}
                <Line
                  points={[
                    [board.x, tail + 0.14, -halfThickness - 0.01],
                    [board.x, tail + 0.14, halfThickness + 0.01],
                  ]}
                  {...LINE}
                />
                <Label position={[board.x, tail + 0.14, halfThickness + 0.07]}>
                  {`${board.dims.thicknessIn.toFixed(1)}"`}
                </Label>
              </>
            )}
          </group>
        );
      })}
    </group>
  );
}
