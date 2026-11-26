import { useCallback, useEffect, useReducer } from "react";
import { ANSWERS, VALID_GUESS_SET } from "../data/words";
import { evaluateGuess, validateGuess } from "../lib/game";
import { getDailyAnswer, getDailyPuzzleNumber, getRandomAnswer } from "../lib/daily";
import { recordDailyResult } from "../lib/stats";
import { gameStorageKey, loadStats, readJSON, STATS_STORAGE_KEY, writeJSON, type PersistedGame } from "../lib/storage";
import type { GameMode, GameStats, GameStatus, GuessFeedback } from "../lib/types";

export interface WordleState extends PersistedGame {
  toast: string;
  stats: GameStats;
  revealVersion: number;
}

type Action =
  | { type: "ADD_LETTER"; letter: string }
  | { type: "BACKSPACE" }
  | { type: "SUBMIT" }
  | { type: "CLEAR_TOAST" }
  | { type: "SHOW_TOAST"; message: string }
  | { type: "SET_HARD_MODE"; enabled: boolean }
  | { type: "SWITCH_MODE"; mode: GameMode; answer: string; puzzleNumber: number; dayKey: string }
  | { type: "RESTORE_GAME"; game: PersistedGame };

const dateKey = (date = new Date()) => date.toISOString().slice(0, 10);

function createGame(mode: GameMode, answer: string, puzzleNumber: number, hardMode: boolean): PersistedGame {
  return { mode, puzzleNumber, dayKey: dateKey(), answer, guesses: [], currentGuess: "", status: "playing", hardMode };
}

function createInitialState(answerOverride?: string): WordleState {
  const now = new Date();
  const puzzleNumber = getDailyPuzzleNumber(now);
  const answer = answerOverride?.toUpperCase() ?? getDailyAnswer(ANSWERS, now);
  const hardMode = readJSON<{ hardMode?: boolean }>("wordle:settings:v1", {}).hardMode ?? false;
  const fresh = createGame("daily", answer, puzzleNumber, hardMode);
  const stored = readJSON<PersistedGame | null>(gameStorageKey("daily", puzzleNumber), null);
  const game = stored && stored.puzzleNumber === puzzleNumber && stored.mode === "daily" && stored.answer === answer
    ? { ...fresh, ...stored, hardMode }
    : fresh;
  return { ...game, toast: "", stats: loadStats(), revealVersion: game.guesses.length };
}

function getHardModeMessage(feedback: GuessFeedback[], guess: string): string {
  const validation = validateGuess(guess, { hardMode: true, previousGuesses: feedback });
  if (validation.valid || validation.error !== "hard-mode") return "Use all revealed hints";
  const violation = validation.violation;
  if (!violation) return "Use all revealed hints";
  if (violation.type === "wrong-position") return `${violation.letter} must stay in its revealed position`;
  if (violation.type === "insufficient-count") return `Your guess must contain ${violation.letter}`;
  return "Use all revealed hints";
}

function reducer(state: WordleState, action: Action): WordleState {
  if (action.type === "CLEAR_TOAST") return { ...state, toast: "" };
  if (action.type === "SHOW_TOAST") return { ...state, toast: action.message };
  if (action.type === "SET_HARD_MODE") return { ...state, hardMode: action.enabled };
  if (action.type === "RESTORE_GAME") return { ...state, ...action.game, toast: "", revealVersion: action.game.guesses.length };

  if (action.type === "SWITCH_MODE") {
    return {
      ...state,
      ...createGame(action.mode, action.answer, action.puzzleNumber, state.hardMode),
      dayKey: action.dayKey,
      toast: action.mode === "practice" ? "Practice mode" : "Daily puzzle",
      revealVersion: 0
    };
  }

  if (state.status !== "playing") return state;

  if (action.type === "ADD_LETTER") {
    if (!/^[A-Z]$/.test(action.letter) || state.currentGuess.length >= 5) return state;
    return { ...state, currentGuess: state.currentGuess + action.letter, toast: "" };
  }

  if (action.type === "BACKSPACE") {
    return { ...state, currentGuess: state.currentGuess.slice(0, -1), toast: "" };
  }

  if (action.type === "SUBMIT") {
    const validation = validateGuess(state.currentGuess, {
      hardMode: state.hardMode,
      previousGuesses: state.guesses
    });
    if (!validation.valid) {
      const message = validation.error === "not-enough-letters"
        ? "Not enough letters"
        : validation.error === "not-in-word-list"
          ? "Not in word list"
          : getHardModeMessage(state.guesses, state.currentGuess);
      return { ...state, toast: message };
    }

    const feedback = { guess: validation.guess, states: evaluateGuess(validation.guess, state.answer) };
    const guesses = [...state.guesses, feedback];
    const won = validation.guess === state.answer;
    const lost = !won && guesses.length >= 6;
    const status: GameStatus = won ? "won" : lost ? "lost" : "playing";
    let stats = state.stats;
    let toast = "";

    if (won) {
      const winMessages = ["Genius", "Magnificent", "Impressive", "Splendid", "Great", "Phew"];
      toast = winMessages[guesses.length - 1];
    } else if (lost) {
      toast = state.answer;
    }

    if (status !== "playing" && state.mode === "daily") {
      stats = recordDailyResult(state.stats, {
        outcome: won ? "win" : "loss",
        attempts: guesses.length,
        puzzleNumber: state.puzzleNumber
      });
    }

    return {
      ...state,
      guesses,
      currentGuess: "",
      status,
      toast,
      stats,
      revealVersion: state.revealVersion + 1
    };
  }

  return state;
}

export function useWordle(options: { answerOverride?: string } = {}) {
  const [state, dispatch] = useReducer(reducer, options.answerOverride, createInitialState);

  useEffect(() => {
    const key = gameStorageKey(state.mode, state.puzzleNumber);
    const persisted: PersistedGame = {
      mode: state.mode,
      puzzleNumber: state.puzzleNumber,
      dayKey: state.dayKey,
      answer: state.answer,
      guesses: state.guesses,
      currentGuess: state.currentGuess,
      status: state.status,
      hardMode: state.hardMode
    };
    writeJSON(key, persisted);
    writeJSON(STATS_STORAGE_KEY, state.stats);
  }, [state]);

  useEffect(() => {
    if (!state.toast) return;
    const timeout = window.setTimeout(() => dispatch({ type: "CLEAR_TOAST" }), 2200);
    return () => window.clearTimeout(timeout);
  }, [state.toast]);

  // Keep an open daily game in sync if the app remains open across UTC midnight.
  useEffect(() => {
    const checkDailyRollover = () => {
      const today = new Date();
      const todayKey = dateKey(today);
      if (state.mode === "daily" && state.dayKey !== todayKey) {
        const puzzleNumber = getDailyPuzzleNumber(today);
        dispatch({
          type: "SWITCH_MODE",
          mode: "daily",
          answer: options.answerOverride?.toUpperCase() ?? getDailyAnswer(ANSWERS, today),
          puzzleNumber,
          dayKey: todayKey
        });
      }
    };
    const interval = window.setInterval(checkDailyRollover, 30_000);
    return () => window.clearInterval(interval);
  }, [state.mode, state.dayKey, options.answerOverride]);

  const addLetter = useCallback((letter: string) => dispatch({ type: "ADD_LETTER", letter: letter.toUpperCase() }), []);
  const backspace = useCallback(() => dispatch({ type: "BACKSPACE" }), []);
  const submit = useCallback(() => dispatch({ type: "SUBMIT" }), []);
  const setHardMode = useCallback((enabled: boolean) => dispatch({ type: "SET_HARD_MODE", enabled }), []);
  const showToast = useCallback((message: string) => dispatch({ type: "SHOW_TOAST", message }), []);
  const clearToast = useCallback(() => dispatch({ type: "CLEAR_TOAST" }), []);

  const switchMode = useCallback((mode: GameMode) => {
    const now = new Date();
    const puzzleNumber = getDailyPuzzleNumber(now);
    const answer = mode === "daily" ? (options.answerOverride?.toUpperCase() ?? getDailyAnswer(ANSWERS, now)) : getRandomAnswer(ANSWERS);
    const key = gameStorageKey(mode, puzzleNumber);
    const saved = readJSON<PersistedGame | null>(key, null);
    if (saved && saved.mode === mode && (mode === "practice" || saved.puzzleNumber === puzzleNumber)) {
      dispatch({ type: "RESTORE_GAME", game: saved });
    } else {
      dispatch({ type: "SWITCH_MODE", mode, answer, puzzleNumber, dayKey: dateKey(now) });
    }
  }, [options.answerOverride]);

  const newPracticeGame = useCallback(() => {
    const now = new Date();
    dispatch({
      type: "SWITCH_MODE",
      mode: "practice",
      answer: getRandomAnswer(ANSWERS),
      puzzleNumber: getDailyPuzzleNumber(now),
      dayKey: dateKey(now)
    });
  }, []);

  return { state, stats: state.stats, addLetter, backspace, submit, setHardMode, switchMode, newPracticeGame, showToast, clearToast };
}
