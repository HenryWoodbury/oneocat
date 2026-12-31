import { useRef, useMemo, useState } from 'react';

import { useSize } from '../hooks/useSize';
import { bezierPath } from '../lib/svgPath';
import { Delayer } from './Delayer';
import css from '../styles/waves.module.css';

const ClassicWaves = ({ paused }: { paused: boolean }) => {
  // Loading paused shows finished lines; the first play draws them in
  const [still, setStill] = useState(paused);
  if (still && !paused) setStill(false);
  const playState = still ? css.still : paused ? css.paused : '';
  const target = useRef(null);
  const size = useSize(target);
  const svgWidth = size?.width || 1440;
  const svgHeight = Math.ceil(svgWidth / 6);
  const viewBox = `0 0 ${svgWidth.toString()} ${svgHeight.toString()}`;
  const waveCount = 30;
  const playX = Math.ceil(svgWidth / 40);
  const playY = Math.ceil(svgHeight / 8);
  const slopeMax = Math.ceil(svgHeight / 16);

  const paths = useMemo(() =>
    Array(waveCount)
      .fill(null)
      .map(() => bezierPath({ svgWidth, svgHeight, playX, playY, slopeMax })),
    [waveCount, svgWidth, svgHeight, playX, playY, slopeMax]
  );

  const waveAnimParams = useMemo(() =>
    paths.map(() => ({
      // eslint-disable-next-line react-hooks/purity
      r: Math.floor(Math.random() * 5000),
      // eslint-disable-next-line react-hooks/purity
      flip: Math.floor(Math.random() * 2) === 0,
    })),
    [paths]
  );
  return (
    <div className={`${css.waves} ${playState}`} ref={target} aria-hidden="true">
      {paths.map((p, i) => {
        const top = (1000 / waveCount * i - svgHeight / 2).toFixed(2);
        const { r, flip } = waveAnimParams[i];
        return (
          <Delayer timer={still ? 0 : r} key={`k${top}`}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox={viewBox} key={i} className={flip ? css.flipped : undefined} style={{top: `${top}px`}}>
              <path className={css.draw} d={p} pathLength="1"></path>
            </svg>
          </Delayer>
        )}
      )}
    </div>
  );
}

export { ClassicWaves };
