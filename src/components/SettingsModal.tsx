import type { AppSettings, ThemePreference } from "../lib/types";
import { Modal } from "./Modal";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdate: (patch: Partial<AppSettings>) => void;
}

export function SettingsModal({ open, onClose, settings, onUpdate }: SettingsModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Settings">
      <div className="settings-list">
        <label className="setting-row">
          <span><strong>Hard mode</strong><small>Revealed hints must be used in later guesses.</small></span>
          <input type="checkbox" checked={settings.hardMode} onChange={(event) => onUpdate({ hardMode: event.target.checked })} />
        </label>
        <label className="setting-row">
          <span><strong>High contrast</strong><small>Use orange and blue tile colors.</small></span>
          <input type="checkbox" checked={settings.highContrast} onChange={(event) => onUpdate({ highContrast: event.target.checked })} />
        </label>
        <div className="setting-row setting-theme">
          <span><strong>Appearance</strong><small>System follows your device preference.</small></span>
          <select value={settings.theme} onChange={(event) => onUpdate({ theme: event.target.value as ThemePreference })} aria-label="Color theme">
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
      </div>
    </Modal>
  );
}
