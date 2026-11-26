import { Modal } from "./Modal";

interface HowToPlayModalProps { open: boolean; onClose: () => void; }

export function HowToPlayModal({ open, onClose }: HowToPlayModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="How to play">
      <div className="how-to-content">
        <p>Guess the hidden five-letter word in six tries.</p>
        <p>After each guess, the tile colors show how close you are:</p>
        <div className="example-row">
          <span className="example-tile correct">W</span><span className="example-tile">E</span><span className="example-tile">A</span><span className="example-tile">R</span><span className="example-tile">Y</span>
        </div>
        <p><strong>Green</strong> means the letter is correct and in the right place.</p>
        <div className="example-row">
          <span className="example-tile">P</span><span className="example-tile present">I</span><span className="example-tile">L</span><span className="example-tile">O</span><span className="example-tile">T</span>
        </div>
        <p><strong>Yellow</strong> means the letter is in the word but in the wrong place.</p>
        <div className="example-row">
          <span className="example-tile">V</span><span className="example-tile">A</span><span className="example-tile">G</span><span className="example-tile absent">U</span><span className="example-tile">E</span>
        </div>
        <p><strong>Gray</strong> means the letter is not in the word.</p>
        <p className="modal-note">Words must be five letters and belong to the game's word list. A new daily puzzle starts at midnight UTC. Practice mode lets you play unlimited rounds.</p>
        <button className="primary-button full-button" type="button" onClick={onClose}>Got it</button>
      </div>
    </Modal>
  );
}
