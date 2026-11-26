import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import App from "../App";

function startGame(answer = "CRANE") {
  localStorage.clear();
  render(<App testAnswer={answer} />);
  fireEvent.click(screen.getByRole("button", { name: "Got it" }));
}

function typeWord(word: string) {
  for (const letter of word) fireEvent.keyDown(window, { key: letter });
}

function submit() { fireEvent.keyDown(window, { key: "Enter" }); }

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

describe("main game flows", () => {
  it("types letters into the active row", () => {
    startGame();
    typeWord("CRA");
    expect(screen.getByRole("img", { name: "C, not submitted" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "R, not submitted" })).toBeInTheDocument();
  });

  it("submits a valid guess and reveals tile states", async () => {
    startGame();
    typeWord("SLATE"); submit();
    await waitFor(() => expect(screen.getByRole("img", { name: /S, absent/ })).toBeInTheDocument());
  });

  it("rejects an invalid word", async () => {
    startGame();
    typeWord("ZZZZZ"); submit();
    expect(await screen.findByText("Not in word list")).toBeInTheDocument();
  });

  it("wins when the correct word is submitted", async () => {
    startGame();
    typeWord("CRANE"); submit();
    expect(await screen.findByText("Solved in 1 guess!")).toBeInTheDocument();
    expect(screen.getByText("Genius")).toBeInTheDocument();
  });

  it("loses after six incorrect valid guesses", async () => {
    startGame();
    for (let attempt = 0; attempt < 6; attempt += 1) {
      typeWord("SLATE"); submit();
    }
    expect(await screen.findByText("The word was CRANE.")).toBeInTheDocument();
  });
});
