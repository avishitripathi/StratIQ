import { useState } from 'react';
import { Competitor } from '../types';
import { formatCurrency, formatShortPrice } from '../data/markets';

interface PricingBarChartProps {
  competitors: Competitor[];
  compact?: boolean;
}

const BAR_COLORS = ['#B6C4FF', '#668AFF', '#4169E1', '#4169E1', '#101828'];

function getBarColor(index: number, total: number): string {
  if (total === 1) return '#4169E1';
  if (index === total - 1) return '#101828';
  if (index === 0) return '#B6C4FF';
  if (index === 1 && total >= 4) return '#668AFF';
  return '#4169E1';
}

export function PricingBarChart({ competitors, compact = false }: PricingBarChartProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const sorted = [...competitors].sort((a, b) => a.priceMonthly - b.priceMonthly);
  const maxPriceRaw = Math.max(...sorted.map((c) => c.priceMonthly), 10);
  const step = maxPriceRaw <= 12 ? 4 : maxPriceRaw <= 24 ? 6 : Math.ceil(maxPriceRaw / 3 / 5) * 5;
  const maxTick = step * 3;
  const ticks = [0, step, step * 2, maxTick];

  const width = compact ? 560 : 460;
  const height = compact ? 156 : 210;
  const chartLeft = compact ? 56 : 44;
  const chartRight = width - 20;
  const chartTop = compact ? 22 : 30;
  const baselineY = compact ? 124 : 175;
  const usableHeight = baselineY - chartTop;
  const usableWidth = chartRight - chartLeft;

  const slotWidth = sorted.length > 0 ? usableWidth / sorted.length : usableWidth;
  const barWidth = Math.min(compact ? 52 : 44, Math.max(22, slotWidth * 0.56));

  const hovered = sorted.find((c) => c.id === hoveredId) ?? null;

  return (
    <div className="relative w-full">
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className={`w-full ${compact ? 'h-40' : 'h-52'} min-w-[320px]`}
          role="img"
          aria-label="Competitor pricing bar chart"
        >
          {ticks.map((tick) => {
            const y = baselineY - (tick / maxTick) * usableHeight;
            const isBase = tick === 0;
            return (
              <g key={tick}>
                <line
                  x1={chartLeft}
                  y1={y}
                  x2={chartRight}
                  y2={y}
                  stroke={isBase ? '#C4C5D6' : '#EDF0FF'}
                  strokeDasharray={isBase || compact ? undefined : '3 3'}
                />
                {!compact && (
                  <text
                    x={chartLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="#6F778B"
                    fontFamily="Inter, sans-serif"
                  >
                    ${tick}
                  </text>
                )}
              </g>
            );
          })}

          {sorted.map((comp, index) => {
            const barHeight = Math.max(
              8,
              (comp.priceMonthly / maxTick) * usableHeight
            );
            const cx = chartLeft + slotWidth * index + slotWidth / 2;
            const x = cx - barWidth / 2;
            const y = baselineY - barHeight;
            const color =
              sorted.length === 5
                ? BAR_COLORS[index]
                : getBarColor(index, sorted.length);
            const isHovered = hoveredId === comp.id;
            const displayLabel =
              comp.shortName ??
              (comp.name.length > 10 ? `${comp.name.slice(0, 9)}…` : comp.name);

            return (
              <g
                key={comp.id}
                onMouseEnter={() => setHoveredId(comp.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(comp.id)}
                onBlur={() => setHoveredId(null)}
                tabIndex={0}
                className="outline-none cursor-pointer"
                aria-label={`${comp.name}: ${formatCurrency(comp.priceMonthly)} per user per month`}
              >
                <rect
                  x={x - 6}
                  y={chartTop - 16}
                  width={barWidth + 12}
                  height={baselineY - chartTop + 34}
                  fill="transparent"
                />
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx={compact ? 4 : 6}
                  fill={isHovered ? '#214FC7' : color}
                  className="transition-colors duration-150"
                />
                <text
                  x={cx}
                  y={y - 8}
                  textAnchor="middle"
                  fontSize={compact ? 11 : 12}
                  fontWeight="600"
                  fill="#101828"
                  fontFamily="Inter, sans-serif"
                >
                  {compact
                    ? formatCurrency(comp.priceMonthly)
                    : formatShortPrice(comp.priceMonthly)}
                </text>
                <text
                  x={cx}
                  y={baselineY + (compact ? 18 : 21)}
                  textAnchor="middle"
                  fontSize="12"
                  fill={isHovered ? '#101828' : '#434654'}
                  fontWeight={isHovered ? '600' : '400'}
                  fontFamily="Inter, sans-serif"
                >
                  {displayLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {hovered && (
        <div
          role="tooltip"
          className="pointer-events-none absolute top-0 right-0 bg-deep-navy text-pure-white rounded-lg px-3 py-2 text-[12px] shadow-md max-w-[220px]"
        >
          <div className="font-semibold">{hovered.name}</div>
          <div className="text-neutral-70 tabular-nums">
            {formatCurrency(hovered.priceMonthly)} / user / mo
          </div>
          <div className="text-primary-80 mt-0.5">{hovered.freePlan}</div>
        </div>
      )}
    </div>
  );
}
