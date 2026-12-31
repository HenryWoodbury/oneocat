import { useEffect, useRef } from 'react';

import { useSize } from '../hooks/useSize';
import { SPACING, PRESETS, createRibbon, ribbonPath, type Ribbon } from '../lib/ribbonPath';
import css from '../styles/waves.module.css';

const FRAME_INTERVAL = 1000 / 30;

// Generated once per page load so that resizing does not reshuffle the waves
const ribbons: Ribbon[] = [];

const Waves = ({ preset, paused }: { preset: keyof typeof PRESETS; paused: boolean }) => {
  const target = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  // Animation time in seconds, which only advances while playing
  const clock = useRef(0);
  // Kept across effect restarts so that continuous resizing does not stall the animation
  const lastFrame = useRef<number | null>(null);
  const size = useSize(target);
  const width = size?.width ?? 0;
  const height = size?.height ?? 0;
  const count = height ? Math.ceil(height / SPACING) + 1 : 0;

  useEffect(() => {
    const paths = svg.current?.querySelectorAll('path');
    if (!paths?.length) return;
    while (ribbons.length < paths.length) ribbons.push(createRibbon());

    const draw = () => {
      paths.forEach((path, i) => {
        path.setAttribute('d', ribbonPath(ribbons[i], PRESETS[preset], width, i * SPACING, clock.current));
      });
    };

    if (paused) {
      // Paused before anything was drawn: skip to a fully revealed frame
      if (clock.current === 0) clock.current = 60;
      lastFrame.current = null;
      draw();
      return;
    }

    draw();
    let frameId = window.requestAnimationFrame(function animate(now) {
      frameId = window.requestAnimationFrame(animate);
      if (lastFrame.current !== null) {
        if (now - lastFrame.current < FRAME_INTERVAL - 1) return;
        clock.current += (now - lastFrame.current) / 1000;
      }
      lastFrame.current = now;
      draw();
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [width, count, preset, paused]);

  return (
    <div className={css.waves} ref={target} aria-hidden="true">
      <svg ref={svg} xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        {Array.from({ length: count }, (_, i) => (
          <path className={preset === 'lines' ? css.line : css.fill} key={i} />
        ))}
      </svg>
    </div>
  );
}

export { Waves };
