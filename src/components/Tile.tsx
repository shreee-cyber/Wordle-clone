import type { CSSProperties } from "react";
import type { TileState } from "../lib/types";

interface TileProps {
  letter?: string;
  state?: TileState;
  reveal?: boolean;
  revealDelay?: number;
  pop?: boolean;
  bounce?: boolean;
  index: number;
}

export function Tile({ letter = "", state, reveal = false, revealDelay = 0, pop = false, bounce = false, index }: TileProps) {
  const labelState = state === "correct" ? "correct" : state === "present" ? "present" : state === "absent" ? "absent" : "not submitted";
  const classes = [
    "tile",
    letter ? "tile-filled" : "",
    state ? `tile-${state}` : "",
    reveal ? "tile-reveal" : "",
    pop ? "tile-pop" : "",
    bounce ? "tile-bounce" : ""
  ].filter(Boolean).join(" ");

  return (
    <div
      className={classes}
      style={{ "--reveal-delay": `${revealDelay}ms`, "--tile-index": index } as CSSProperties}
      role="img"
      aria-label={`${letter || "Empty"}, ${labelState}`}
      data-testid="tile"
    >
      <span>{letter}</span>
    </div>
  );
}
