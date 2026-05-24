import { useCallback, useRef, useState } from 'react';

import { Canvas } from './Canvas';
import { createBezierWave, drawPath, type Grid2D, type Waves } from '../lib/wavePath';
import { getPreferredScheme } from '../lib/colors';
import css from '../styles/draw.module.css';

const defineTracks = (pathStart: Grid2D[], pathEnd: Grid2D[], steps: number) => {
  const tracks = [];
  for (let i = 0; i < pathStart.length; i++) {
    const xDiff = (pathEnd[i].x - pathStart[i].x) / steps;
    const yDiff = (pathEnd[i].y - pathStart[i].y) / steps;
    tracks.push({
      x: xDiff,
      y: yDiff
    })
  }
  return tracks;
}

const definePath = (
  width: number,
  offsetY = 60,
  maxWavelength = 300,
  maxCurves = 9,
  playX = 60, 
  playY = 60
) => {
  const curves = Math.min(Math.ceil(width / maxWavelength), maxCurves);
  const wavelength = Math.ceil(width / (curves - 1));
  const startX = Math.ceil(Math.random() * playX - wavelength);
  const startY = Math.ceil(Math.random() * playY + offsetY);
  
  const knots: Grid2D[] = [{
    x: startX,
    y: startY
  }]; 

  for (let i = 1; i < curves + 2; i++) {
    const knotX = knots[i-1].x + wavelength + Math.floor(Math.random() * playX - playX / 2);
    const knotY = Math.ceil(Math.random() * playY + offsetY);
    knots.push({
      x: knotX,
      y: knotY
    })
  }

  knots.push({
    x: width + wavelength + Math.floor(Math.random() * playX - playX / 2),
    y: Math.ceil(Math.random() * playY + offsetY)
  })

  return knots;
}

const OceanEffect = () => {
  const canvasContextRef = useRef<CanvasRenderingContext2D | null>(null);
  const [paths, setPaths] = useState<Waves | null>([]);
  const fps = 30;
  const gap = 30;
  const maxWavelength = 200;
  const maxCurves = 9;
  const playX = 60;
  const playY = 60;
  const tension = 0.5;
  const speed = 1000; // milliseconds

  const getCanvasContext = useCallback((context: CanvasRenderingContext2D | null) => {
    canvasContextRef.current = context;
    if (!context) return;
    // All of these values can be made user-configurable
    let offsetY = 0;
    const waves: Waves = [];
    const { devicePixelRatio: ratio = 1 } = window;
    const steps = Math.floor(speed / 1000 * fps);
    while ((offsetY + 30) < context.canvas.height / ratio) {
      const pathStart = definePath(context.canvas.width / ratio, offsetY, maxWavelength, maxCurves, playX, playY);
      const pathEnd = definePath(context.canvas.width/ ratio, offsetY - gap, maxWavelength, maxCurves, playX, playY);
      const tracks = defineTracks(pathStart, pathEnd, steps);
      waves.push({
        start: pathStart,
        end: pathEnd,
        tension: tension,
        tracks: tracks,
        gap: gap,
        speed: speed,
        step: 0,
        steps: steps,
        offsetY: offsetY,
      });
      offsetY += gap;
    }
    setPaths(waves);
  }, []);

  const classNames = [ css.full ];

/*
  const waveClick = (event: MouseEvent) => {
    event.preventDefault();
    console.log(event);
  };
*/

// Should be able to use lineDash and lineDashOffset following the same model as the SVG animation
// animation: dash 5s linear;  where 'dash' changes offset from 1 to 0;
  const draw = () => {
    const canvasContext = canvasContextRef.current;
    if (!canvasContext) return;
    // Layers a slightly transparent layer over last drawn wave
    const fillStyle = getPreferredScheme() === 'dark' ? 'rgb(13 14 17)' : 'rgb(255 255 255)';
    const overlayFillStyle = getPreferredScheme() === 'dark' ? 'rgb(13 14 17 / 3%)' : 'rgb(255 255 255 / 4%)';
    const strokeStyle = getPreferredScheme() === 'dark' ? 'rgb(97 176 255 / 20%)' : 'rgb(20 30 255 / 20%)';
    canvasContext.fillStyle = fillStyle;
    canvasContext.fillRect(0, 0, canvasContext.canvas.width, canvasContext.canvas.height);
    canvasContext.lineWidth = 2;
    canvasContext.strokeStyle = strokeStyle;
    canvasContext.fillStyle = overlayFillStyle;

    paths?.forEach(p => {
      canvasContext.fillRect(0, 0, canvasContext.canvas.width, canvasContext.canvas.height);
      const wave = createBezierWave(
        p.start,
        p.tension
      );
      wave?.forEach((w) => {
        drawPath(canvasContext, w);
      });
    });
  };

  const animate = () => {
    const canvasContext = canvasContextRef.current;
    if (!canvasContext) return;
    const { devicePixelRatio: ratio = 1 } = window;
    const fillStyle = getPreferredScheme() === 'dark' ? 'rgb(13 14 17)' : 'rgb(255 255 255)';
    const overlayFillStyle = getPreferredScheme() === 'dark' ? 'rgb(13 14 17 / 3%)' : 'rgb(255 255 255 / 4%)';
    const strokeStyle = getPreferredScheme() === 'dark' ? 'rgb(97 176 255 / 20%)' : 'rgb(20 30 255 / 20%)';
    canvasContext.fillStyle = fillStyle;
    canvasContext.fillRect(0, 0, canvasContext.canvas.width, canvasContext.canvas.height);
    canvasContext.lineWidth = 2;
    canvasContext.strokeStyle = strokeStyle;
    canvasContext.fillStyle = overlayFillStyle;
    const waves: Waves = [];
    paths?.forEach(p => {
      let step = p.step + 1;
      let start = p.start;
      let end = p.end;
      let tracks = p.tracks;
      let animatedPath: Grid2D[] = [];
      let offsetY = p.offsetY;
      if (step >= p.steps) {
        animatedPath = p.end;
        step = 0;
        start = p.end;
        offsetY -= gap;
        end = definePath(canvasContext.canvas.width/ratio, offsetY, maxWavelength, maxCurves, playX, playY);
        tracks = defineTracks(start, end, p.steps);
      } else {
        for (let i = 0; i < start.length; i++) {
          animatedPath.push({
            x: start[i].x + tracks[i].x * step,        
            y: start[i].y + tracks[i].y * step,        
          });
        }
      }
      const wave = createBezierWave(
        animatedPath,
        p.tension,
      );
      wave?.forEach((w) => {
        drawPath(canvasContext, w);
      });

// Almost there. What I need to do is remove from the waves array any wave that passes out of the canvas
// And add a new wave at the bottom. Could also implement an easing function to avoid the "snap" as the
// track value changes. Or could simply manipulate track values after the initial start wave instead of
// targeting a new end point on the "steps" phase.
      const newPath = {
        start: start,
        end: end,
        tension: p.tension,
        tracks: tracks,
        gap: p.gap,
        speed: p.speed,
        step: step,
        steps: p.steps,
        offsetY: offsetY,
      };
      waves.push(newPath);
    });
    setPaths(waves);
  }

  return (
    <div className={ classNames.join(' ') }>
      <Canvas 
        animate={animate}
        draw={draw}
        fps={fps}
//        onMouseMove={disturbanceEffect}
        getCanvasContext={getCanvasContext} 
      />
    </div>
  );

}

export { OceanEffect };