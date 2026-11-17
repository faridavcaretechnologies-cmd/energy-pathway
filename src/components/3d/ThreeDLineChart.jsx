import React, { useState, useEffect, useMemo, useRef } from "react";
import { get3DFaceColors, get3DOffset, formatVal } from "./threeDUtils";

const DEFAULT_YEARS = [2021, 2025, 2028, 2035, 2040, 2045, 2050];

const ThreeDLineChart = ({
  rows = [],
  lines = [],
  years = DEFAULT_YEARS,
  unit = "MtCO2e",
  depth = 20,
  angle = 35,
  height = 320,
  animated = true
}) => {
  const containerRef = useRef(null);
  const [hiddenKeys, setHiddenKeys] = useState([]);
  const [hoveredKey, setHoveredKey] = useState(null);
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [animProgress, setAnimProgress] = useState(animated ? 0 : 1);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0, visible: false, data: null });

  const { dx, dy } = useMemo(() => get3DOffset(depth, angle), [depth, angle]);

  const visibleLines = useMemo(() => lines.filter((l) => !hiddenKeys.includes(l.key)), [lines, hiddenKeys]);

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
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimProgress(eased);
      if (progress < 1) {
        animId = requestAnimationFrame(animate);
      }
    };

    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [animated, rows, lines]);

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
  const maxVal = useMemo(() => {
    let m = 0;
    rows.forEach((r) => {
      visibleLines.forEach((l) => {
        const v = Number(r[l.key]) || 0;
        if (v > m) m = v;
      });
    });
    if (m === 0) m = 10;
    const pow = Math.pow(10, Math.floor(Math.log10(m)));
    return Math.ceil(m / (pow / 2)) * (pow / 2);
  }, [rows, visibleLines]);

  const ticks = useMemo(() => {
    const steps = 4;
    return Array.from({ length: steps + 1 }, (_, i) => Math.round((maxVal / steps) * i));
  }, [maxVal]);

  const colCount = rows.length || 1;
  const stepX = chartWidth / (colCount - 1);
  const xCoords = useMemo(() => rows.map((_, i) => padLeft + i * stepX), [rows, padLeft, stepX]);

  // Generate paths for each line
  const linePaths = useMemo(() => {
    return visibleLines.map((line) => {
      const points = rows.map((r, i) => {
        const val = Number(r[line.key]) || 0;
        const targetHeight = maxVal > 0 ? (val / maxVal) * chartHeight : 0;
        const currentHeight = targetHeight * animProgress;
        const x = xCoords[i];
        const y = baselineY - currentHeight;
        return {
          year: r.year,
          val,
          x,
          y,
          x3d: x + dx,
          y3d: y - dy
        };
      });

      // Front 2D path
      let d = "";
      // 3D Ribbon path
      let dRibbon = "";

      if (points.length > 0) {
        d = `M ${points[0].x} ${points[0].y}`;
        for (let i = 1; i < points.length; i++) {
          d += ` L ${points[i].x} ${points[i].y}`;
        }

        // Ribbon connects top edge to 3D offset edge
        dRibbon = `M ${points[0].x} ${points[0].y}`;
        for (let i = 1; i < points.length; i++) {
          dRibbon += ` L ${points[i].x} ${points[i].y}`;
        }
        for (let i = points.length - 1; i >= 0; i--) {
          dRibbon += ` L ${points[i].x3d} ${points[i].y3d}`;
        }
        dRibbon += " Z";
      }

      return {
        ...line,
        points,
        d,
        dRibbon,
        colors: get3DFaceColors(line.color)
      };
    });
  }, [visibleLines, rows, maxVal, chartHeight, animProgress, xCoords, baselineY, dx, dy]);

  const toggleLine = (key) => {
    setHiddenKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const handleMouseEnterMarker = (pt, line, e) => {
    setHoveredKey(line.key);
    setHoveredPoint(pt);
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setTooltipPos({
        x: (pt.x / svgWidth) * rect.width,
        y: (pt.y / svgHeight) * rect.height - 10,
        visible: true,
        data: {
          name: line.name,
          year: pt.year,
          val: pt.val,
          color: line.color
        }
      });
    }
  };

  const handleMouseLeave = () => {
    setHoveredKey(null);
    setHoveredPoint(null);
    setTooltipPos((prev) => ({ ...prev, visible: false }));
  };

  return (
    <div className="relative w-full select-none" ref={containerRef}>
      {/* 3D Tooltip */}
      {tooltipPos.visible && tooltipPos.data && (
        <div
          className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-full transition-all duration-150"
          style={{ left: tooltipPos.x, top: tooltipPos.y }}
        >
          <div className="rounded-xl border border-slate-700/80 bg-slate-900/95 px-3 py-2 text-xs text-white shadow-xl backdrop-blur-md">
            <div className="flex items-center gap-1.5 font-bold text-slate-200">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: tooltipPos.data.color }} />
              <span>{tooltipPos.data.name} ({tooltipPos.data.year})</span>
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-base font-extrabold text-emerald-400">
                {formatVal(tooltipPos.data.val, 1)}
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
          <linearGradient id="lineFloorGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#F8FAFC" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="lineWallGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#F1F5F9" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#F8FAFC" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* 3D Back Wall */}
        <polygon
          points={`
            ${padLeft + dx},${padTop} 
            ${padLeft + chartWidth + dx},${padTop} 
            ${padLeft + chartWidth + dx},${baselineY - dy} 
            ${padLeft + dx},${baselineY - dy}
          `}
          fill="url(#lineWallGrad)"
        />

        {/* 3D Floor Plane */}
        <polygon
          points={`
            ${padLeft},${baselineY} 
            ${padLeft + dx},${baselineY - dy} 
            ${padLeft + chartWidth + dx},${baselineY - dy} 
            ${padLeft + chartWidth},${baselineY}
          `}
          fill="url(#lineFloorGrad)"
          stroke="#E2E8F0"
          strokeWidth="1"
        />

        {/* Grid lines on back wall */}
        {ticks.map((tickVal, i) => {
          const yPos = maxVal > 0 ? baselineY - (tickVal / maxVal) * chartHeight : baselineY;
          return (
            <g key={`line-tick-${i}`}>
              <line
                x1={padLeft + dx}
                y1={yPos - dy}
                x2={padLeft + chartWidth + dx}
                y2={yPos - dy}
                stroke="#E2E8F0"
                strokeWidth="1"
                strokeDasharray={i === 0 ? "none" : "3 3"}
              />
              <line
                x1={padLeft}
                y1={yPos}
                x2={padLeft + dx}
                y2={yPos - dy}
                stroke="#E2E8F0"
                strokeWidth="0.8"
              />
              <text
                x={padLeft - 10}
                y={yPos + 4}
                textAnchor="end"
                className="text-[11px] font-semibold fill-slate-400 font-mono"
              >
                {formatVal(tickVal, 1)}
              </text>
            </g>
          );
        })}

        {/* Floor drop shadow projections */}
        {linePaths.map((lp) => (
          <path
            key={`shadow-line-${lp.key}`}
            d={`M ${lp.points[0]?.x || 0} ${baselineY} ` + lp.points.map((p) => `L ${p.x + dx * 0.4} ${baselineY - dy * 0.4}`).join(" ")}
            fill="none"
            stroke="rgba(15, 23, 42, 0.08)"
            strokeWidth="3"
            strokeDasharray="4 3"
          />
        ))}

        {/* 3D Ribbon and Lines */}
        {linePaths.map((lp) => {
          const isHovered = hoveredKey === lp.key;
          const isDimmed = hoveredKey !== null && !isHovered;

          return (
            <g
              key={`line-group-${lp.key}`}
              className="transition-all duration-200"
              style={{ opacity: isDimmed ? 0.3 : 1 }}
            >
              {/* 3D Ribbon Extrusion */}
              <path
                d={lp.dRibbon}
                fill={lp.colors.top}
                fillOpacity="0.35"
                stroke={lp.colors.highlight}
                strokeWidth="0.5"
              />

              {/* Front Crisp Line */}
              <path
                d={lp.d}
                fill="none"
                stroke={lp.color}
                strokeWidth={isHovered ? 3.5 : 2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  filter: isHovered ? `drop-shadow(0 4px 8px ${lp.color}88)` : "none"
                }}
              />

              {/* Data Markers */}
              {lp.points.map((pt, ptIdx) => {
                const isPtHovered = hoveredPoint && hoveredPoint.year === pt.year && hoveredKey === lp.key;

                return (
                  <g
                    key={`pt-${lp.key}-${pt.year}`}
                    className="cursor-pointer"
                    onMouseEnter={(e) => handleMouseEnterMarker(pt, lp, e)}
                    onMouseLeave={handleMouseLeave}
                  >
                    {/* 3D Sphere Marker */}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isPtHovered ? 6 : 4}
                      fill={lp.color}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      style={{
                        transition: "all 0.15s ease",
                        filter: isPtHovered ? `drop-shadow(0 0 6px ${lp.color})` : "none"
                      }}
                    />
                  </g>
                );
              })}
            </g>
          );
        })}

        {/* Baseline Line */}
        <line
          x1={padLeft}
          y1={baselineY}
          x2={padLeft + chartWidth}
          y2={baselineY}
          stroke="#94A3B8"
          strokeWidth="1.5"
        />

        {/* X-Axis Year Labels */}
        {rows.map((r, i) => (
          <text
            key={`line-year-${r.year}`}
            x={xCoords[i]}
            y={baselineY + 22}
            textAnchor="middle"
            className="text-[12px] font-semibold fill-slate-500"
          >
            {r.year}
          </text>
        ))}
      </svg>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 px-2">
        {lines.map((l) => {
          const isHidden = hiddenKeys.includes(l.key);
          const isHovered = hoveredKey === l.key;

          return (
            <button
              key={`legend-line-${l.key}`}
              type="button"
              onClick={() => toggleLine(l.key)}
              onMouseEnter={() => setHoveredKey(l.key)}
              onMouseLeave={() => setHoveredKey(null)}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all duration-200 ${
                isHidden
                  ? "bg-slate-100 text-slate-400 opacity-60 line-through"
                  : isHovered
                  ? "bg-slate-800 text-white shadow-md scale-105"
                  : "bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200/80"
              }`}
            >
              <span
                className="h-2 w-4 rounded-full"
                style={{ backgroundColor: l.color }}
              />
              <span>{l.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ThreeDLineChart;
