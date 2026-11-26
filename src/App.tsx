import { useCallback, useEffect, useMemo, useState } from "react";
import { Board } from "./components/Board";
import { Countdown } from "./components/Countdown";
import { HowToPlayModal } from "./components/HowToPlayModal";
import { Keyboard } from "./components/Keyboard";
import { SettingsModal } from "./components/SettingsModal";
import { StatsModal } from "./components/StatsModal";
import { Toast } from "./components/Toast";
import { useSettings } from "./hooks/useSettings";
import { useWordle } from "./hooks/useWordle";
import { HOW_TO_PLAY_KEY, readJSON } from "./lib/storage";
import type { TileState } from "./lib/types";

interface AppProps { testAnswer?: string; }

export default function App({ testAnswer }: AppProps) {
  const { state, stats, addLetter, backspace, submit, setHardMode, switchMode, newPracticeGame, showToast } = useWordle({ answerOverride: testAnswer });
  const { settings, update } = useSettings();
  const [modal, setModal] = useState<"how-to" | "stats" | "settings" | null>(() =>
    readJSON<boolean>(HOW_TO_PLAY_KEY, false) ? null : "how-to"
  );
  const [shake, setShake] = useState(false);

  useEffect(() => { setHardMode(settings.hardMode); }, [settings.hardMode, setHardMode]);

  const onKey = useCallback((key: string) => {
    if (modal) return;
    if (key === "ENTER") { submit(); return; }
    if (key === "BACKSPACE") { backspace(); return; }
    if (/^[A-Z]$/.test(key)) addLetter(key);
  }, [addLetter, backspace, modal, state.currentGuess.length, state.toast, submit]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || modal) return;
      if (event.key === "Enter") { event.preventDefault(); onKey("ENTER"); }
      else if (event.key === "Backspace") { event.preventDefault(); onKey("BACKSPACE"); }
      else if (/^[a-zA-Z]$/.test(event.key)) onKey(event.key.toUpperCase());
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modal, onKey]);

  useEffect(() => {
    if (!state.toast || state.toast === "Genius" || state.toast === "Magnificent" || state.toast === "Impressive" || state.toast === "Splendid" || state.toast === "Great" || state.toast === "Phew" || state.toast === state.answer) return;
    if (state.toast === "Not enough letters" || state.toast === "Not in word list" || state.toast.includes("revealed") || state.toast.startsWith("Your guess")) {
      setShake(true);
      const timeout = window.setTimeout(() => setShake(false), 450);
      return () => window.clearTimeout(timeout);
    }
  }, [state.toast, state.answer]);

  const keyStates = useMemo(() => {
    const rank: Record<TileState, number> = { absent: 1, present: 2, correct: 3 };
    const best = new Map<string, TileState>();
    for (const row of state.guesses) {
      row.guess.split("").forEach((letter, index) => {
        const next = row.states[index];
        const current = best.get(letter);
        if (!current || rank[next] > rank[current]) best.set(letter, next);
      });
    }
    return best;
  }, [state.guesses]);

  const closeHowTo = () => {
    try { localStorage.setItem(HOW_TO_PLAY_KEY, "true"); } catch { /* Private browsing may block storage. */ }
    setModal(null);
  };

  const shareResult = async () => {
    const rows = state.guesses.map((row) => row.states.map((value) => {
      if (settings.highContrast) return value === "correct" ? "🟦" : value === "present" ? "🟧" : "⬛";
      return value === "correct" ? "🟩" : value === "present" ? "🟨" : "⬛";
    }).join("")).join("\n");
    const score = state.status === "won" ? `${state.guesses.length}/6` : "X/6";
    const title = state.mode === "daily" ? `Wordle #${state.puzzleNumber}` : "Wordle Practice";
    const text = `${title} ${score}\n\n${rows}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast("Result copied");
    } catch {
      showToast("Clipboard unavailable in this browser");
    }
  };

  const modeLabel = state.mode === "daily" ? `Puzzle #${state.puzzleNumber}` : "Practice mode";
  const gameOver = state.status !== "playing";

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-mark" aria-hidden="true">W</div>
        <div className="brand-copy"><h1>WORDLE</h1><span>THE DAILY WORD GAME</span></div>
        <nav className="header-actions" aria-label="Game menu">
          <button type="button" className="icon-button" onClick={() => setModal("how-to")} aria-label="How to play" title="How to play">?</button>
          <button type="button" className="icon-button" onClick={() => setModal("stats")} aria-label="Statistics" title="Statistics">▥</button>
          <button type="button" className="icon-button" onClick={() => setModal("settings")} aria-label="Settings" title="Settings">⚙</button>
        </nav>
      </header>

      <section className="game-content">
        <div className="mode-switch" role="group" aria-label="Game mode">
          <button type="button" className={state.mode === "daily" ? "mode-button active" : "mode-button"} onClick={() => switchMode("daily")}>Daily</button>
          <button type="button" className={state.mode === "practice" ? "mode-button active" : "mode-button"} onClick={() => switchMode("practice")}>Practice</button>
        </div>
        <div className="puzzle-caption"><span>{modeLabel}</span>{state.hardMode && <span className="hard-mode-tag">HARD MODE</span>}{state.mode === "daily" && !gameOver && <span className="caption-countdown">NEXT IN <Countdown /></span>}</div>

        <Board guesses={state.guesses} currentGuess={state.currentGuess} status={state.status} revealVersion={state.revealVersion} shake={shake} />

        <div className="keyboard-area">
          <Keyboard keyStates={keyStates} onKey={onKey} disabled={gameOver} />
        </div>

        {gameOver && (
          <section className="end-panel" aria-live="polite">
            <p className="end-message">{state.status === "won" ? `Solved in ${state.guesses.length} ${state.guesses.length === 1 ? "guess" : "guesses"}!` : `The word was ${state.answer}.`}</p>
            <div className="end-actions">
              <button type="button" className="primary-button" onClick={shareResult}>Share result</button>
              {state.mode === "practice" ? <button type="button" className="secondary-button" onClick={newPracticeGame}>Play again</button> : <div className="next-puzzle">NEXT WORD IN <Countdown /></div>}
            </div>
          </section>
        )}

        {state.mode === "practice" && !gameOver && <button type="button" className="quiet-link" onClick={newPracticeGame}>New practice word</button>}
        <p className="keyboard-hint">Use your keyboard or tap the letters above.</p>
      </section>

      <footer className="footer"><span>Five letters. Six tries. One word.</span><span>Daily puzzle resets at midnight UTC.</span></footer>

      <Toast message={state.toast} />
      <HowToPlayModal open={modal === "how-to"} onClose={closeHowTo} />
      <StatsModal open={modal === "stats"} onClose={() => setModal(null)} stats={stats} />
      <SettingsModal
        open={modal === "settings"}
        onClose={() => setModal(null)}
        settings={settings}
        onUpdate={(patch) => {
          update(patch);
          if (patch.hardMode !== undefined) setHardMode(patch.hardMode);
        }}
      />
    </main>
  );
}
