import { useState } from 'react';

import { ClassicWaves } from './ClassicWaves';
import { EffectPicker } from './EffectPicker';
import { Waves } from './Waves';
import { loadEffect, loadPaused, saveEffect, savePaused, type EffectId } from '../lib/effects';

const Background = () => {
  const [effect, setEffect] = useState(loadEffect);

  const [paused, setPaused] = useState(loadPaused);

  const togglePaused = () => {
    setPaused(!paused);
    savePaused(!paused);
  };

  const selectEffect = (next: EffectId) => {
    setEffect(next);
    saveEffect(next);
  };

  return (
    <>
      {effect === 'classic'
        ? <ClassicWaves paused={paused} />
        : <Waves key={effect} preset={effect} paused={paused} />}
      <EffectPicker
        effect={effect}
        onSelect={selectEffect}
        paused={paused}
        onTogglePaused={togglePaused}
      />
    </>
  );
}

export { Background };
