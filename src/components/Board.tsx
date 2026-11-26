import { useEffect, useState } from "react";
import type { GuessFeedback, GameStatus } from "../lib/types";
import { Row } from "./Row";

interface BoardProps {
  guesses: GuessFeedback[];
  currentGuess: string;
  status: GameStatus;
  revealVersion: number;
  shake?: boolean;
}

export function Board({ guesses, currentGuess, status, revealVersion, shake = false }: BoardProps) {
  const [revealingVersion, setRevealingVersion] = useState(revealVersion);

  useEffect(() => {
    setRevealingVersion(revealVersion);
  }, [revealVersion]);

  return (
    <section className={`board-wrap ${shake ? "board-shake" : ""}`} aria-label="Wordle game board">
      <div className="board" role="group" aria-label="Six attempts, five letters each">
        {Array.from({ length: 6 }, (_, index) => {
          const guess = guesses[index];
          const active = index === guesses.length && status === "playing";
          return (
            <Row
              key={index}
              rowIndex={index}
              guess={guess}
              currentGuess={active ? currentGuess : ""}
              active={active}
              reveal={Boolean(guess) && index === guesses.length - 1 && revealingVersion > 0}
              won={status === "won" && index === guesses.length - 1}
            />
          );
        })}
      </div>
    </section>
  );
}
