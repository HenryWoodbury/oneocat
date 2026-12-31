export const EFFECTS = [
  { id: 'ribbons', label: 'Ribbons' },
  { id: 'lines', label: 'Lines' },
  { id: 'classic', label: 'Classic' },
] as const;

export type EffectId = (typeof EFFECTS)[number]['id'];

const EFFECT_KEY = 'wave-effect';
const PAUSED_KEY = 'wave-paused';

// Storage can be unavailable, for example when the browser blocks site data
const read = (key: string) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const write = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // The choice then lasts only until the page is closed
  }
};

export const loadEffect = (): EffectId => {
  const stored = read(EFFECT_KEY);
  return EFFECTS.find(({ id }) => id === stored)?.id ?? 'ribbons';
};

export const saveEffect = (effect: EffectId) => write(EFFECT_KEY, effect);

// Without a stored choice, the system reduced motion setting decides
export const loadPaused = () => {
  const stored = read(PAUSED_KEY);
  if (stored !== null) return stored === 'true';
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

export const savePaused = (paused: boolean) => write(PAUSED_KEY, String(paused));
