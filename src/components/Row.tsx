import { Tile } from "./Tile";
import type { GuessFeedback } from "../lib/types";

interface RowProps {
  guess?: GuessFeedback;
  currentGuess?: string;
  active?: boolean;
  rowIndex: number;
  reveal?: boolean;
  won?: boolean;
}

export function Row({ guess, currentGuess = "", active = false, rowIndex, reveal = false, won = false }: RowProps) {
  const letters = guess ? [...guess.guess] : [...currentGuess.padEnd(5, " ")];
  return (
    <div className={`board-row ${active ? "row-active" : ""}`} aria-label={`Attempt ${rowIndex + 1}`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Tile
          key={`${rowIndex}-${index}`}
          letter={letters[index]?.trim() ?? ""}
          state={guess?.states[index]}
          reveal={Boolean(guess && reveal)}
          revealDelay={index * 250}
          pop={active && Boolean(letters[index]?.trim()) && index === currentGuess.length - 1}
          bounce={won && rowIndex === (guess ? rowIndex : -1)}
          index={index}
        />
      ))}
    </div>
  );
}

