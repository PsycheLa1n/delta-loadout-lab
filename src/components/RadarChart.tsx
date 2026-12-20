import { DIMENSION_META } from '../data/tags';
import { DIMENSION_KEYS, type DimensionKey } from '../types';
import { clamp } from '../lib/format';

const CX = 180;
const CY = 168;
const RADIUS = 92;
const LABEL_RADIUS = 122;

function polarPoint(index: number, radius: number): [number, number] {
  const angle = ((-90 + index * 60) * Math.PI) / 180;
  return [CX + Math.cos(angle) * radius, CY + Math.sin(angle) * radius];
}

function pointsFor(values: number[]): string {
  return values
    .map((value, index) => {
      const [x, y] = polarPoint(index, (RADIUS * clamp(value)) / 100);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

const GRID_LEVELS = [0.25, 0.5, 0.75, 1];

interface RadarChartProps {
  dims: Record<DimensionKey, number>;
}

export function RadarChart({ dims }: RadarChartProps) {
  const values = DIMENSION_KEYS.map((key) => clamp(dims[key]));
  const valueText = DIMENSION_KEYS.map(
    (key) => `${DIMENSION_META[key].label} ${Math.round(dims[key])}`,
  ).join('，');

  return (
    <div className="radar-chart-wrap">
      <svg
        className="radar-chart"
        viewBox="0 0 360 334"
        role="img"
        aria-labelledby="radar-title radar-desc"
      >
        <title id="radar-title">六维打法倾向雷达图</title>
        <desc id="radar-desc">{valueText}</desc>

        {GRID_LEVELS.map((level) => (
          <polygon
            key={level}
            points={pointsFor(DIMENSION_KEYS.map(() => level * 100))}
            className="radar-grid"
          />
        ))}

        {DIMENSION_KEYS.map((key, index) => {
          const [x, y] = polarPoint(index, RADIUS);
          return <line key={key} x1={CX} y1={CY} x2={x} y2={y} className="radar-axis" />;
        })}

        <polygon points={pointsFor(values)} className="radar-area" />

        {values.map((value, index) => {
          const [x, y] = polarPoint(index, (RADIUS * value) / 100);
          return <circle key={index} cx={x} cy={y} r="3" className="radar-dot" />;
        })}

        {DIMENSION_KEYS.map((key, index) => {
          const [x, y] = polarPoint(index, LABEL_RADIUS);
          const anchor = x < CX - 8 ? 'end' : x > CX + 8 ? 'start' : 'middle';
          const yOffset = index === 0 ? -7 : index === 3 ? 14 : 0;
          return (
            <text
              key={key}
              x={x}
              y={y + yOffset}
              textAnchor={anchor}
              className="radar-label"
            >
              <tspan x={x}>{DIMENSION_META[key].label}</tspan>
              <tspan x={x} dy="15" className="radar-label-value">
                {Math.round(dims[key])}
              </tspan>
            </text>
          );
        })}
      </svg>
    </div>
  );
}
