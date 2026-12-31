// Tuning values, in pixels and seconds
const SPACING = 33;
const AMPLITUDE = 22;
const PRESETS = {
  ribbons: { minThickness: 1, maxThickness: SPACING },
  lines: { minThickness: 0, maxThickness: 0 },
};
const PERIOD = { min: 10, max: 20 };
const REVEAL = { duration: 5, maxDelay: 5 };
const SAMPLE_STEP = 36;
const TIP_TAPER = 160;

type Sine = { k: number; speed: number; phase: number };

export type Ribbon = {
  swell: Sine;
  ripple: Sine;
  body: Sine;
  detail: Sine;
  delay: number;
  fromRight: boolean;
};

const between = (min: number, max: number) => min + Math.random() * (max - min);
const sign = () => (Math.random() < 0.5 ? -1 : 1);

const sine = (minLength: number, maxLength: number): Sine => ({
  k: (2 * Math.PI) / between(minLength, maxLength),
  speed: (sign() * 2 * Math.PI) / between(PERIOD.min, PERIOD.max),
  phase: between(0, 2 * Math.PI),
});

const createRibbon = (): Ribbon => ({
  swell: sine(600, 1100),
  ripple: sine(260, 480),
  body: sine(420, 900),
  detail: sine(180, 360),
  delay: between(0, REVEAL.maxDelay),
  fromRight: sign() < 0,
});

const valueAt = ({ k, speed, phase }: Sine, x: number, t: number) =>
  Math.sin(k * x + speed * t + phase);

type Point = [number, number];

const point = ([x, y]: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;

// Quadratic curves through the midpoints keep the sampled edge smooth
const smooth = (points: Point[]) => {
  let data = '';
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nextX, nextY] = points[i + 1];
    data += ` Q ${point(points[i])} ${point([(x + nextX) / 2, (y + nextY) / 2])}`;
  }
  return `${data} L ${point(points[points.length - 1])}`;
};

// Closed outline of one wave at time t; empty until its reveal starts
const ribbonPath = (
  ribbon: Ribbon,
  { minThickness, maxThickness }: (typeof PRESETS)[keyof typeof PRESETS],
  width: number,
  baseY: number,
  t: number
) => {
  const progress = Math.min(1, Math.max(0, (t - ribbon.delay) / REVEAL.duration));
  if (progress === 0) return '';
  // The tip overshoots by the taper length so a finished wave has full thickness
  const reach = progress * (width + TIP_TAPER);
  const length = Math.min(reach, width);
  const steps = Math.max(2, Math.ceil(length / SAMPLE_STEP));
  const top: Point[] = [];
  const bottom: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const distance = (length * i) / steps;
    const x = ribbon.fromRight ? width - distance : distance;
    const centre =
      baseY + AMPLITUDE * (0.7 * valueAt(ribbon.swell, x, t) + 0.3 * valueAt(ribbon.ripple, x, t));
    const swelling = 0.5 + 0.35 * valueAt(ribbon.body, x, t) + 0.15 * valueAt(ribbon.detail, x, t);
    const taper = Math.min(1, (reach - distance) / TIP_TAPER);
    const half = ((minThickness + (maxThickness - minThickness) * swelling ** 2) * taper) / 2;
    top.push([x, centre - half]);
    bottom.push([x, centre + half]);
  }
  bottom.reverse();
  return `M ${point(top[0])}${smooth(top)} L ${point(bottom[0])}${smooth(bottom)} Z`;
};

export { SPACING, PRESETS, createRibbon, ribbonPath };
