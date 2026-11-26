import { calculateWinPercentage } from "../lib/stats";
import type { GameStats } from "../lib/types";
import { Modal } from "./Modal";

interface StatsModalProps { open: boolean; onClose: () => void; stats: GameStats; }

export function StatsModal({ open, onClose, stats }: StatsModalProps) {
  const winPercentage = calculateWinPercentage(stats);
  const maxBar = Math.max(1, ...stats.guessDistribution);
  return (
    <Modal open={open} onClose={onClose} title="Statistics" wide>
      <div className="stats-grid">
        <div><strong>{stats.gamesPlayed}</strong><span>Played</span></div>
        <div><strong>{winPercentage}</strong><span>Win %</span></div>
        <div><strong>{stats.currentStreak}</strong><span>Current streak</span></div>
        <div><strong>{stats.maxStreak}</strong><span>Max streak</span></div>
      </div>
      <section className="distribution" aria-label="Guess distribution">
        <h3>GUESS DISTRIBUTION</h3>
        {stats.guessDistribution.map((count, index) => (
          <div className="distribution-row" key={index}>
            <span>{index + 1}</span>
            <div className="distribution-bar" style={{ width: `${Math.max(count > 0 ? 8 : 0, (count / maxBar) * 100)}%` }}>
              {count}
            </div>
          </div>
        ))}
      </section>
      <p className="modal-note">Your daily results are saved on this device.</p>
    </Modal>
  );
}
