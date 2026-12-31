import { EFFECTS, type EffectId } from '../lib/effects';
import css from '../styles/picker.module.css';

type EffectPickerProps = {
  effect: EffectId;
  onSelect: (effect: EffectId) => void;
  paused: boolean;
  onTogglePaused: () => void;
}

const EffectPicker = ({ effect, onSelect, paused, onTogglePaused }: EffectPickerProps) => (
  <>
    <button type="button" className={css.button} popoverTarget="effect-panel" aria-label="Choose wave effect">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M2 7q2.5-3 5 0t5 0 5 0 5 0M2 12q2.5-3 5 0t5 0 5 0 5 0M2 17q2.5-3 5 0t5 0 5 0 5 0" />
      </svg>
    </button>
    <div id="effect-panel" className={css.panel} popover="auto">
      <fieldset>
        <legend>Wave effect</legend>
        {EFFECTS.map(({ id, label }) => (
          <label key={id}>
            <input type="radio" name="effect" value={id} checked={effect === id} onChange={() => onSelect(id)} />
            {label}
          </label>
        ))}
      </fieldset>
      <button type="button" className={css.playback} onClick={onTogglePaused}>
        {paused ? 'Play' : 'Pause'}
      </button>
    </div>
  </>
);

export { EffectPicker };
