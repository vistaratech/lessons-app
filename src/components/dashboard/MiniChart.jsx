import React from "react";

// Lightweight SVG bar chart — no external chart library needed
export function BarChart({ data, height = 120, barColor = "#065f46" }) {
  if (!data || data.length === 0) return null;
  const max = Math.max(...data.map((d) => d.value), 1);
  const barWidth = Math.min(32, Math.floor((280 - (data.length - 1) * 4) / data.length));

  return (
    <div className="overflow-x-auto">
      <svg
        width={data.length * (barWidth + 4) + 8}
        height={height + 30}
        className="mx-auto"
      >
        {data.map((d, i) => {
          const barH = (d.value / max) * height;
          const x = 4 + i * (barWidth + 4);
          const y = height - barH;
          return (
            <g key={i}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barH}
                rx={4}
                fill={barColor}
                opacity={0.85}
                className="transition-all duration-500"
              >
                <title>{`${d.label}: ${d.value}`}</title>
              </rect>
              <text
                x={x + barWidth / 2}
                y={height + 14}
                textAnchor="middle"
                className="fill-slate-400 dark:fill-slate-500"
                fontSize={9}
              >
                {d.label}
              </text>
              {d.value > 0 && (
                <text
                  x={x + barWidth / 2}
                  y={y - 4}
                  textAnchor="middle"
                  className="fill-slate-500 dark:fill-slate-400"
                  fontSize={10}
                  fontWeight={600}
                >
                  {d.value}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// Progress ring (donut chart segment)
export function ProgressRing({ percent, size = 64, strokeWidth = 6, color = "#065f46" }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        className="text-stone-200 dark:text-stone-700"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        className="transition-all duration-700"
      />
    </svg>
  );
}

// Donut chart for subject distribution
export function DonutChart({ segments, size = 140, strokeWidth = 20 }) {
  if (!segments || segments.length === 0) return null;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  if (total === 0) return null;

  let accumulated = 0;
  const colors = [
    "#065f46", "#92400e", "#1e40af", "#be185d", "#7c3aed",
    "#0f766e", "#b45309", "#4338ca", "#e11d48", "#6d28d9",
  ];

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        {segments.map((seg, i) => {
          const pct = seg.value / total;
          const dashLength = pct * circumference;
          const dashOffset = -(accumulated / total) * circumference;
          accumulated += seg.value;
          return (
            <circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={colors[i % colors.length]}
              strokeWidth={strokeWidth}
              strokeDasharray={`${dashLength} ${circumference - dashLength}`}
              strokeDashoffset={dashOffset}
              className="transition-all duration-500"
            >
              <title>{`${seg.label}: ${seg.value} (${Math.round(pct * 100)}%)`}</title>
            </circle>
          );
        })}
      </svg>
      <div className="absolute text-center">
        <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{total}</p>
        <p className="text-[10px] text-slate-400 dark:text-slate-500">total</p>
      </div>
    </div>
  );
}

// Legend for donut chart
export function ChartLegend({ segments }) {
  const colors = [
    "#065f46", "#92400e", "#1e40af", "#be185d", "#7c3aed",
    "#0f766e", "#b45309", "#4338ca", "#e11d48", "#6d28d9",
  ];

  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
      {segments.map((seg, i) => (
        <div key={i} className="flex items-center gap-1">
          <div
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: colors[i % colors.length] }}
          />
          <span className="text-[10px] text-slate-500 dark:text-slate-400">
            {seg.label} ({seg.value})
          </span>
        </div>
      ))}
    </div>
  );
}
