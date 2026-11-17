import React, { useState, useEffect, useMemo, useRef } from "react";
import { get3DFaceColors, get3DOffset, get3DColumnPaths, formatVal, adjustBrightness } from "./threeDUtils";

const ThreeDColumnChart = ({
  data = [],
  name = "Total Value",
  color = "#16A34A",
  unit = "TWh",
  depth = 22,
  angle = 35,
  height = 320,
  animated = true
}) => {
  const containerRef = useRef(null);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [animProgress, setAnimProgress] = useState(animated ? 0 : 1);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0, visible: false, entry: null });

  // 3D Offset
  const { dx, dy } = useMemo(() => get3DOffset(depth, angle), [depth, angle]);
  const faceColors = useMemo(() => get3DFaceColors(color), [color]);

  // Entrance animation
  useEffect(() => {
    if (!animated) {
      setAnimProgress(1);
      return;
    }
    setAnimProgress(0);
    let startTime = null;
    let animId = null;
    const duration = 850;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimProgress(eased);
      if (progress < 1) {
        animId = requestAnimationFrame(animate);
      }
    };

    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [animated, data]);

  // Dimensions
  const svgWidth = 720;
  const svgHeight = height;
  const padLeft = 65;
  const padRight = 40;
  const padTop = 35;
  const padBottom = 55;

  const baselineY = svgHeight - padBottom;
  const chartWidth = svgWidth - padLeft - padRight - dx;
  const chartHeight = baselineY - padTop - dy;

  // Max value calculation
  const rawMax = useMemo(() => {
    const m = Math.max(...data.map((d) => Number(d.value) || 0), 10);
    const pow = Math.pow(10, Math.floor(Math.log10(m)));
    return Math.ceil(m / (pow / 2)) * (pow / 2);
  }, [data]);

  // Grid ticks (4-5 ticks)
  const ticks = useMemo(() => {
    const steps = 4;
    return Array.from({ length: steps + 1 }, (_, i) => Math.round((rawMax / steps) * i));
  }, [rawMax]);

  // Column calculations
  const colCount = data.length || 1;
  const slotWidth = chartWidth / colCount;
  const colWidth = Math.min(Math.max(slotWidth * 0.48, 22), 52);

  const columns = useMemo(() => {
    return data.map((d, i) => {
      const val = Number(d.value) || 0;
      const targetHeight = (val / rawMax) * chartHeight;
      const currentHeight = targetHeight * animProgress;
      const x = padLeft + i * slotWidth + (slotWidth - colWidth) / 2;
      const y = baselineY - currentHeight;

      const paths = get3DColumnPaths(x, y, colWidth, currentHeight, dx, dy);
      return {
        ...d,
        index: i,
        val,
        x,
        y,
        currentHeight,
        targetHeight,
        paths
      };
    });
  }, [data, rawMax, chartHeight, animProgress, padLeft, slotWidth, colWidth, baselineY, dx, dy]);

  const handleMouseEnter = (col, e) => {
    setHoveredIdx(col.index);
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const colCenterX = (col.x + colWidth / 2 + dx / 2) / svgWidth * rect.width;
      const colTopY = (col.y - dy) / svgHeight * rect.height;
      setTooltipPos({
        x: colCenterX,
        y: Math.max(colTopY - 10, 10),
        visible: true,
        entry: col
      });
    }
  };

  const handleMouseLeave = () => {
    setHoveredIdx(null);
    setTooltipPos((prev) => ({ ...prev, visible: false }));
  };

  return (
    <div className="relative w-full select-none" ref={containerRef}>
      {/* Floating 3D Tooltip */}
      {tooltipPos.visible && tooltipPos.entry && (
        <div
          className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-full transition-all duration-150"
          style={{ left: tooltipPos.x, top: tooltipPos.y }}
        >
          <div className="rounded-xl border border-slate-700/80 bg-slate-900/95 px-3 py-2 text-xs text-white shadow-xl backdrop-blur-md">
            <div className="flex items-center gap-1.5 font-bold text-slate-200">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: color }} />
              <span>{name} ({tooltipPos.entry.year || tooltipPos.entry.label})</span>
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-base font-extrabold text-emerald-400">
                {formatVal(tooltipPos.entry.val)}
              </span>
              <span className="text-[11px] font-medium text-slate-400">{unit}</span>
            </div>
          </div>
        </div>
      )}

      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="w-full h-auto overflow-visible"
        style={{ filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.03))" }}
      >
        <defs>
          {/* Linear gradient for Front Face */}
          <linearGradient id={`grad-front-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={faceColors.front} stopOpacity="1" />
            <stop offset="100%" stopColor={faceColors.side} stopOpacity="1" />
          </linearGradient>

          {/* Linear gradient for Top Face */}
          <linearGradient id={`grad-top-${color.replace("#", "")}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor={faceColors.top} stopOpacity="1" />
            <stop offset="100%" stopColor={faceColors.highlight} stopOpacity="1" />
          </linearGradient>

          {/* Linear gradient for Side Face */}
          <linearGradient id={`grad-side-${color.replace("#", "")}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={faceColors.side} stopOpacity="1" />
            <stop offset="100%" stopColor={adjustBrightness(color, -38)} stopOpacity="1" />
          </linearGradient>

          {/* 3D Floor gradient */}
          <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#F8FAFC" stopOpacity="0.2" />
          </linearGradient>

          {/* 3D Back wall gradient */}
          <linearGradient id="wallGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#F1F5F9" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#F8FAFC" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* 3D Back Wall Plane */}
        <polygon
          points={`
            ${padLeft + dx},${padTop} 
            ${padLeft + chartWidth + dx},${padTop} 
            ${padLeft + chartWidth + dx},${baselineY - dy} 
            ${padLeft + dx},${baselineY - dy}
          `}
          fill="url(#wallGrad)"
        />

        {/* 3D Floor Plane */}
        <polygon
          points={`
            ${padLeft},${baselineY} 
            ${padLeft + dx},${baselineY - dy} 
            ${padLeft + chartWidth + dx},${baselineY - dy} 
            ${padLeft + chartWidth},${baselineY}
          `}
          fill="url(#floorGrad)"
          stroke="#E2E8F0"
          strokeWidth="1"
        />

        {/* Floor Vanishing Lines for Columns */}
        {columns.map((col, idx) => (
          <line
            key={`floor-line-${idx}`}
            x1={col.x + colWidth / 2}
            y1={baselineY}
            x2={col.x + colWidth / 2 + dx}
            y2={baselineY - dy}
            stroke="#CBD5E1"
            strokeWidth="0.8"
            strokeDasharray="2 2"
          />
        ))}

        {/* Back Wall Horizontal Grid Lines & Y-Axis Labels */}
        {ticks.map((tickVal, i) => {
          const yPos = baselineY - (tickVal / rawMax) * chartHeight;
          return (
            <g key={`tick-${i}`}>
              {/* Back wall horizontal grid line */}
              <line
                x1={padLeft + dx}
                y1={yPos - dy}
                x2={padLeft + chartWidth + dx}
                y2={yPos - dy}
                stroke="#E2E8F0"
                strokeWidth="1"
                strokeDasharray={i === 0 ? "none" : "3 3"}
              />
              {/* Left wall extension connecting line */}
              <line
                x1={padLeft}
                y1={yPos}
                x2={padLeft + dx}
                y2={yPos - dy}
                stroke="#E2E8F0"
                strokeWidth="0.8"
              />
              {/* Y-Axis Label */}
              <text
                x={padLeft - 10}
                y={yPos + 4}
                textAnchor="end"
                className="text-[11px] font-semibold fill-slate-400 font-mono"
              >
                {formatVal(tickVal)}
              </text>
            </g>
          );
        })}

        {/* Floor Shadows under columns */}
        {columns.map((col, i) => (
          <path
            key={`shadow-${i}`}
            d={col.paths.shadow}
            fill="rgba(15, 23, 42, 0.08)"
            style={{
              transition: "all 0.25s ease"
            }}
          />
        ))}

        {/* 3D Columns */}
        {columns.map((col, i) => {
          const isHovered = hoveredIdx === i;
          const isDimmed = hoveredIdx !== null && !isHovered;

          return (
            <g
              key={`col-${i}`}
              className="cursor-pointer transition-all duration-200"
              style={{
                opacity: isDimmed ? 0.35 : 1,
                transform: isHovered ? "translateY(-3px)" : "none",
                transition: "transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.2s ease"
              }}
              onMouseEnter={(e) => handleMouseEnter(col, e)}
              onMouseLeave={handleMouseLeave}
            >
              {/* Front Face */}
              <path
                d={col.paths.front}
                fill={`url(#grad-front-${color.replace("#", "")})`}
                stroke={faceColors.border}
                strokeWidth="0.5"
                style={{
                  filter: isHovered ? `drop-shadow(0 6px 12px ${color}44)` : "none"
                }}
              />

              {/* Right Side Face (3D Depth) */}
              <path
                d={col.paths.side}
                fill={`url(#grad-side-${color.replace("#", "")})`}
                stroke={adjustBrightness(color, -35)}
                strokeWidth="0.5"
              />

              {/* Top Face (3D Cap) */}
              <path
                d={col.paths.top}
                fill={`url(#grad-top-${color.replace("#", "")})`}
                stroke={faceColors.highlight}
                strokeWidth="0.6"
              />

              {/* Value Label on Top of Bar */}
              {animProgress > 0.8 && (
                <text
                  x={col.x + colWidth / 2 + dx / 2}
                  y={col.y - dy - 8}
                  textAnchor="middle"
                  className="text-[11px] font-bold fill-slate-700 pointer-events-none transition-opacity duration-300"
                  style={{
                    opacity: animProgress,
                    fill: isHovered ? color : "#334155"
                  }}
                >
                  {formatVal(col.val)}
                </text>
              )}

              {/* X-Axis Year / Label */}
              <text
                x={col.x + colWidth / 2}
                y={baselineY + 22}
                textAnchor="middle"
                className={`text-[12px] font-semibold transition-colors duration-200 ${
                  isHovered ? "fill-emerald-700 font-bold" : "fill-slate-500"
                }`}
              >
                {col.year || col.label}
              </text>
            </g>
          );
        })}

        {/* Ground Baseline Line */}
        <line
          x1={padLeft}
          y1={baselineY}
          x2={padLeft + chartWidth}
          y2={baselineY}
          stroke="#94A3B8"
          strokeWidth="1.5"
        />
      </svg>

      {/* Clean Interactive Legend Bottom */}
      <div className="mt-2 flex items-center justify-center gap-4 text-xs font-medium text-slate-600">
        <div className="flex items-center gap-1.5">
          <span
            className="h-3 w-3 rounded-sm shadow-sm"
            style={{
              backgroundColor: color,
              borderTop: `2px solid ${faceColors.top}`,
              borderRight: `2px solid ${faceColors.side}`
            }}
          />
          <span>{name}</span>
        </div>
        <span className="text-slate-400">|</span>
        <span className="text-[11px] text-slate-500 font-medium">Unit: {unit} / year</span>
      </div>
    </div>
  );
};

export default ThreeDColumnChart;
