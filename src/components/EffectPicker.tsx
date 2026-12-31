import { useState } from 'react';

import { EFFECTS, type EffectId } from '../lib/effects';
import css from '../styles/picker.module.css';

type EffectPickerProps = {
  effect: EffectId;
  onSelect: (effect: EffectId) => void;
  paused: boolean;
  playbackDisabled: boolean;
  onTogglePaused: () => void;
}

// Older browsers ignore popover attributes, so the panel is toggled by state there
const hasPopover = 'popover' in HTMLElement.prototype;

const EffectPicker = ({ effect, onSelect, paused, playbackDisabled, onTogglePaused }: EffectPickerProps) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className={css.button} popoverTarget={hasPopover ? 'effect-panel' : undefined} onClick={hasPopover ? undefined : () => setOpen(!open)} aria-label="Choose wave effect">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M2 7q2.5-3 5 0t5 0 5 0 5 0M2 12q2.5-3 5 0t5 0 5 0 5 0M2 17q2.5-3 5 0t5 0 5 0 5 0" />
        </svg>
      </button>
      <div id="effect-panel" className={css.panel} popover={hasPopover ? 'auto' : undefined} hidden={!hasPopover && !open}>
        <fieldset>
          <legend>Wave effect</legend>
          {EFFECTS.map(({ id, label }) => (
            <label key={id}>
              <input type="radio" name="effect" value={id} checked={effect === id} onChange={() => onSelect(id)} />
              {label}
            </label>
          ))}
        </fieldset>
        <button type="button" className={css.playback} onClick={onTogglePaused} disabled={playbackDisabled}>
          {paused ? 'Play' : 'Pause'}
        </button>
      </div>
    </>
  );
};

export { EffectPicker };
