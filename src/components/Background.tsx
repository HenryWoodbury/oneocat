import { useState } from 'react';

import { ClassicWaves } from './ClassicWaves';
import { EffectPicker } from './EffectPicker';
import { Waves } from './Waves';
import { loadEffect, loadPaused, saveEffect, savePaused, type EffectId } from '../lib/effects';

const Background = () => {
  const [effect, setEffect] = useState(loadEffect);

  const [paused, setPaused] = useState(loadPaused);

  // Classic draws only once, after which there is nothing to pause
  const [drawn, setDrawn] = useState(false);

  const togglePaused = () => {
    setPaused(!paused);
    savePaused(!paused);
  };

  const selectEffect = (next: EffectId) => {
    setEffect(next);
    setDrawn(false);
    saveEffect(next);
  };

  return (
    <>
      {effect === 'classic'
        ? <ClassicWaves paused={paused} onDrawingChange={setDrawn} />
        : <Waves key={effect} preset={effect} paused={paused} />}
      <EffectPicker
        effect={effect}
        onSelect={selectEffect}
        paused={paused}
        playbackDisabled={effect === 'classic' && drawn}
        onTogglePaused={togglePaused}
      />
    </>
  );
}

export { Background };
