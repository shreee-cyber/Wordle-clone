import type { TileState } from "../lib/types";

interface KeyProps {
  value: string;
  state?: TileState;
  wide?: boolean;
  onClick: (value: string) => void;
}

export function Key({ value, state, wide = false, onClick }: KeyProps) {
  return (
    <button
      type="button"
      className={`key ${wide ? "key-wide" : ""} ${state ? `key-${state}` : ""}`}
      onClick={() => onClick(value)}
      aria-label={value === "ENTER" ? "Enter guess" : value === "BACKSPACE" ? "Delete last letter" : `Type ${value}`}
    >
      {value === "BACKSPACE" ? <span aria-hidden="true">⌫</span> : value}
    </button>
  );
}
