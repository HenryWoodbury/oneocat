import { useRef, useMemo, useState, type AnimationEvent } from 'react';

import { useSize } from '../hooks/useSize';
import { bezierPath } from '../lib/svgPath';
import css from '../styles/waves.module.css';

const WAVE_SPACING = 1000 / 30;
const MAX_DELAY = 5000;

type Stagger = { delay: number; flip: boolean };

// Generated once per page load so that resizing does not restart or reorder the draw-in
const staggers: Stagger[] = [];

const staggerFor = (i: number) =>
  (staggers[i] ??= {
    delay: Math.floor(Math.random() * MAX_DELAY),
    flip: Math.random() < 0.5,
  });

type ClassicWavesProps = {
  paused: boolean;
  onDrawingChange: (drawn: boolean) => void;
}

const ClassicWaves = ({ paused, onDrawingChange }: ClassicWavesProps) => {
  // Loading paused shows finished lines; the first play draws them in
  const [still, setStill] = useState(paused);
  if (still && !paused) setStill(false);
  const playState = still ? css.still : paused ? css.paused : '';

  const target = useRef<HTMLDivElement>(null);
  const size = useSize(target);
  const svgWidth = size?.width || 1440;
  const svgHeight = Math.ceil(svgWidth / 6);
  const viewBox = `0 0 ${svgWidth.toString()} ${svgHeight.toString()}`;
  const waveCount = Math.ceil((size?.height || 1000) / WAVE_SPACING) + 1;
  const playX = Math.ceil(svgWidth / 40);
  const playY = Math.ceil(svgHeight / 8);
  const slopeMax = Math.ceil(svgHeight / 16);

  const paths = useMemo(() =>
    Array.from({ length: waveCount }, () =>
      bezierPath({ svgWidth, svgHeight, playX, playY, slopeMax })
    ),
    [waveCount, svgWidth, svgHeight, playX, playY, slopeMax]
  );

  const reportEnd = (event: AnimationEvent<HTMLDivElement>) => {
    const animations = event.currentTarget.getAnimations({ subtree: true });
    if (animations.every((animation) => animation.playState === 'finished')) onDrawingChange(true);
  };

  return (
    <div
      className={`${css.waves} ${playState}`}
      ref={target}
      onAnimationStart={() => onDrawingChange(false)}
      onAnimationEnd={reportEnd}
      aria-hidden="true"
    >
      {paths.map((p, i) => {
        const top = (WAVE_SPACING * i - svgHeight / 2).toFixed(2);
        const { delay, flip } = staggerFor(i);
        return (
          <svg xmlns="http://www.w3.org/2000/svg" viewBox={viewBox} key={i} className={flip ? css.flipped : undefined} style={{top: `${top}px`}}>
            <path className={css.draw} d={p} pathLength="1" style={{ animationDelay: `${delay}ms` }}></path>
          </svg>
        );
      })}
    </div>
  );
}

export { ClassicWaves };
