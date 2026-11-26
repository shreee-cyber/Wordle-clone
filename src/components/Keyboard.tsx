import type { TileState } from "../lib/types";
import { Key } from "./Key";

const ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

interface KeyboardProps {
  keyStates: Map<string, TileState>;
  onKey: (key: string) => void;
  disabled?: boolean;
}

export function Keyboard({ keyStates, onKey, disabled = false }: KeyboardProps) {
  return (
    <div className="keyboard" aria-label="On-screen keyboard">
      {ROWS.map((row, rowIndex) => (
        <div className="keyboard-row" key={rowIndex}>
          {rowIndex === 2 && <Key value="ENTER" wide onClick={onKey} />}
          {[...row].map((letter) => (
            <Key key={letter} value={letter} state={keyStates.get(letter)} onClick={onKey} />
          ))}
          {rowIndex === 2 && <Key value="BACKSPACE" wide onClick={onKey} />}
        </div>
      ))}
      <span className="sr-only" aria-live="polite">{disabled ? "Game complete" : "Keyboard ready"}</span>
    </div>
  );
}
