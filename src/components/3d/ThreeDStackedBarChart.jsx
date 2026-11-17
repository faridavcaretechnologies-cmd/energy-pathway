import React, { useState, useEffect, useMemo, useRef } from "react";
import { get3DFaceColors, get3DOffset, get3DColumnPaths, formatVal, adjustBrightness } from "./threeDUtils";

const DEFAULT_YEARS = [2021, 2025, 2028, 2035, 2040, 2045, 2050];

const ThreeDStackedBarChart = ({
  series = {},
  colorMap = {},
  years = DEFAULT_YEARS,
  unit = "TWh",
  depth = 22,
  angle = 35,
  height = 340,
  showTotal = true,
  animated = true
}) => {
  const containerRef = useRef(null);
  const [hiddenKeys, setHiddenKeys] = useState([]);
  const [hoveredKey, setHoveredKey] = useState(null);
  const [hoveredSegment, setHoveredSegment] = useState(null);
  const [animProgress, setAnimProgress] = useState(animated ? 0 : 1);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0, visible: false, data: null });

  const { dx, dy } = useMemo(() => get3DOffset(depth, angle), [depth, angle]);

  // Keys sorted so downward/stable trends sit on bottom baseline and upward trends grow on top
  const allKeys = useMemo(() => {
    const raw = Object.keys(series);
    return [...raw].sort((a, b) => {
      const aArr = series[a] || [];
      const bArr = series[b] || [];
      const aDelta = (Number(aArr[aArr.length - 1]) || 0) - (Number(aArr[0]) || 0);
      const bDelta = (Number(bArr[bArr.length - 1]) || 0) - (Number(bArr[0]) || 0);
      return aDelta - bDelta;
    });
  }, [series]);

  const visibleKeys = useMemo(() => allKeys.filter((k) => !hiddenKeys.includes(k)), [allKeys, hiddenKeys]);

  // Precompute 3D colors for each key
  const keyColors = useMemo(() => {
    const map = {};
    allKeys.forEach((k) => {
      const base = colorMap[k] || "#0284C7";
      map[k] = {
        base,
        ...get3DFaceColors(base)
      };
    });
    return map;
  }, [allKeys, colorMap]);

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
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimProgress(eased);
      if (progress < 1) {
        animId = requestAnimationFrame(animate);
      }
    };

    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [animated, series, hiddenKeys]);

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

  // Calculate totals per year
  const totalsByYear = useMemo(() => {
    return years.map((_, i) => {
      return visibleKeys.reduce((sum, key) => sum + (Number(series[key]?.[i]) || 0), 0);
    });
  }, [years, visibleKeys, series]);

  const maxTotal = useMemo(() => {
    const m = Math.max(...totalsByYear, 10);
    const pow = Math.pow(10, Math.floor(Math.log10(m)));
    return Math.ceil(m / (pow / 2)) * (pow / 2);
  }, [totalsByYear]);

  // Y-axis ticks
  const ticks = useMemo(() => {
    const steps = 4;
    return Array.from({ length: steps + 1 }, (_, i) => Math.round((maxTotal / steps) * i));
  }, [maxTotal]);

  // Slot and column widths
  const colCount = years.length || 1;
  const slotWidth = chartWidth / colCount;
  const colWidth = Math.min(Math.max(slotWidth * 0.48, 22), 52);

  // Build stacks for each year
  const stackData = useMemo(() => {
    return years.map((year, yearIdx) => {
      const colX = padLeft + yearIdx * slotWidth + (slotWidth - colWidth) / 2;
      let accumHeight = 0;
      const segments = [];
      const yearTotal = totalsByYear[yearIdx] || 0;

      visibleKeys.forEach((key) => {
        const val = Number(series[key]?.[yearIdx]) || 0;
        const targetHeight = maxTotal > 0 ? (val / maxTotal) * chartHeight : 0;
        const currentHeight = targetHeight * animProgress;
        const yBottom = baselineY - accumHeight;
        const yTop = yBottom - currentHeight;

        const paths = get3DColumnPaths(colX, yTop, colWidth, currentHeight, dx, dy);

        segments.push({
          key,
          year,
          val,
          share: yearTotal > 0 ? (val / yearTotal) * 100 : 0,
          currentHeight,
          yBottom,
          yTop,
          paths,
          colors: keyColors[key]
        });

        accumHeight += currentHeight;
      });

      return {
        year,
        yearIdx,
        colX,
        total: yearTotal,
        totalHeight: accumHeight,
        topY: baselineY - accumHeight,
        segments
      };
    });
  }, [years, visibleKeys, series, totalsByYear, maxTotal, chartHeight, animProgress, padLeft, slotWidth, colWidth, baselineY, dx, dy, keyColors]);

  const toggleKey = (k) => {
    setHiddenKeys((prev) => (prev.includes(k) ? prev.filter((item) => item !== k) : [...prev, k]));
  };

  const handleMouseEnterSegment = (segment, col, e) => {
    setHoveredKey(segment.key);
    setHoveredSegment(segment);
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const colCenterX = (col.colX + colWidth / 2 + dx / 2) / svgWidth * rect.width;
      const segmentMidY = (segment.yTop + segment.currentHeight / 2 - dy / 2) / svgHeight * rect.height;
      setTooltipPos({
        x: colCenterX,
        y: Math.max(segmentMidY - 10, 10),
        visible: true,
        data: {
          key: segment.key,
          val: segment.val,
          year: segment.year,
          share: segment.share,
          total: col.total,
          color: segment.colors.base
        }
      });
    }
  };

  const handleMouseLeave = () => {
    setHoveredKey(null);
    setHoveredSegment(null);
    setTooltipPos((prev) => ({ ...prev, visible: false }));
  };

  return (
    <div className="relative w-full select-none" ref={containerRef}>
      {/* Floating 3D Tooltip */}
      {tooltipPos.visible && tooltipPos.data && (
        <div
          className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-full transition-all duration-150"
          style={{ left: tooltipPos.x, top: tooltipPos.y }}
        >
          <div className="rounded-xl border border-slate-700/80 bg-slate-900/95 px-3 py-2 text-xs text-white shadow-xl backdrop-blur-md">
            <div className="flex items-center gap-1.5 font-bold text-slate-200">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: tooltipPos.data.color }} />
              <span>{tooltipPos.data.key} ({tooltipPos.data.year})</span>
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-base font-extrabold text-emerald-400">
                {formatVal(tooltipPos.data.val)}
              </span>
              <span className="text-[11px] font-medium text-slate-400">{unit}</span>
              <span className="ml-1 text-[11px] font-semibold text-slate-300">
                ({tooltipPos.data.share.toFixed(1)}%)
              </span>
            </div>
            <div className="mt-0.5 text-[10px] text-slate-400 font-medium">
              Total {tooltipPos.data.year}: {formatVal(tooltipPos.data.total)} {unit}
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
          {/* Create linear gradients for each category */}
          {allKeys.map((k) => {
            const kc = keyColors[k];
            const safeKey = k.replace(/[^a-zA-Z0-9]/g, "_");
            return (
              <React.Fragment key={`defs-${safeKey}`}>
                <linearGradient id={`stack-front-${safeKey}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={kc.front} />
                  <stop offset="100%" stopColor={adjustBrightness(kc.front, -12)} />
                </linearGradient>
                <linearGradient id={`stack-top-${safeKey}`} x1="0" y1="1" x2="1" y2="0">
                  <stop offset="0%" stopColor={kc.top} />
                  <stop offset="100%" stopColor={kc.highlight} />
                </linearGradient>
                <linearGradient id={`stack-side-${safeKey}`} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor={kc.side} />
                  <stop offset="100%" stopColor={adjustBrightness(kc.side, -15)} />
                </linearGradient>
              </React.Fragment>
            );
          })}

          <linearGradient id="stackFloorGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#F8FAFC" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="stackWallGrad" x1="0" y1="0" x2="1" y2="0">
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
          fill="url(#stackWallGrad)"
        />

        {/* 3D Floor Plane */}
        <polygon
          points={`
            ${padLeft},${baselineY} 
            ${padLeft + dx},${baselineY - dy} 
            ${padLeft + chartWidth + dx},${baselineY - dy} 
            ${padLeft + chartWidth},${baselineY}
          `}
          fill="url(#stackFloorGrad)"
          stroke="#E2E8F0"
          strokeWidth="1"
        />

        {/* Floor Guide Lines for Columns */}
        {stackData.map((col, idx) => (
          <line
            key={`floor-guide-${idx}`}
            x1={col.colX + colWidth / 2}
            y1={baselineY}
            x2={col.colX + colWidth / 2 + dx}
            y2={baselineY - dy}
            stroke="#CBD5E1"
            strokeWidth="0.8"
            strokeDasharray="2 2"
          />
        ))}

        {/* Back Wall Horizontal Grid Lines & Y-Axis Labels */}
        {ticks.map((tickVal, i) => {
          const yPos = maxTotal > 0 ? baselineY - (tickVal / maxTotal) * chartHeight : baselineY;
          return (
            <g key={`stack-tick-${i}`}>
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
                {formatVal(tickVal)}
              </text>
            </g>
          );
        })}

        {/* Floor Shadows */}
        {stackData.map((col, i) => {
          const shadowPath = `M ${col.colX} ${baselineY} L ${col.colX + dx} ${baselineY - dy} L ${col.colX + colWidth + dx} ${baselineY - dy} L ${col.colX + colWidth} ${baselineY} Z`;
          return (
            <path key={`shadow-stack-${i}`} d={shadowPath} fill="rgba(15, 23, 42, 0.08)" />
          );
        })}

        {/* 3D Stacked Columns */}
        {stackData.map((col) => {
          const isColActive = hoveredSegment && hoveredSegment.year === col.year;

          return (
            <g key={`stack-group-${col.year}`} className="transition-all duration-200">
              {/* Stack Segments (rendered bottom to top) */}
              {col.segments.map((seg, segIdx) => {
                if (seg.currentHeight <= 0) return null;
                const isHovered = hoveredKey === seg.key;
                const isDimmed = hoveredKey !== null && !isHovered;
                const isTopVisible = segIdx === col.segments.length - 1;
                const safeKey = seg.key.replace(/[^a-zA-Z0-9]/g, "_");

                return (
                  <g
                    key={`seg-${col.year}-${seg.key}`}
                    className="cursor-pointer transition-all duration-200"
                    style={{
                      opacity: isDimmed ? 0.35 : 1
                    }}
                    onMouseEnter={(e) => handleMouseEnterSegment(seg, col, e)}
                    onMouseLeave={handleMouseLeave}
                  >
                    {/* Front Face */}
                    <path
                      d={seg.paths.front}
                      fill={`url(#stack-front-${safeKey})`}
                      stroke={seg.colors.border}
                      strokeWidth="0.5"
                      style={{
                        filter: isHovered ? `drop-shadow(0 4px 8px ${seg.colors.base}55)` : "none"
                      }}
                    />

                    {/* Right Side Face (3D Depth) */}
                    <path
                      d={seg.paths.side}
                      fill={`url(#stack-side-${safeKey})`}
                      stroke={adjustBrightness(seg.colors.base, -35)}
                      strokeWidth="0.5"
                    />

                    {/* Top Face (Only on topmost visible segment of the stack) */}
                    {isTopVisible && (
                      <path
                        d={seg.paths.top}
                        fill={`url(#stack-top-${safeKey})`}
                        stroke={seg.colors.highlight}
                        strokeWidth="0.6"
                      />
                    )}

                    {/* Subtle 3D joint divider between stacked layers */}
                    {!isTopVisible && (
                      <path
                        d={`M ${col.colX} ${seg.yTop} L ${col.colX + colWidth} ${seg.yTop} L ${col.colX + colWidth + dx} ${seg.yTop - dy}`}
                        stroke="rgba(255,255,255,0.4)"
                        strokeWidth="0.8"
                        fill="none"
                      />
                    )}
                  </g>
                );
              })}

              {/* Total Label above stack */}
              {showTotal && animProgress > 0.8 && col.total > 0 && (
                <text
                  x={col.colX + colWidth / 2 + dx / 2}
                  y={col.topY - dy - 8}
                  textAnchor="middle"
                  className="text-[11px] font-bold fill-slate-700 pointer-events-none transition-opacity duration-300"
                  style={{
                    opacity: animProgress,
                    fill: isColActive ? "#047857" : "#334155"
                  }}
                >
                  {formatVal(col.total)}
                </text>
              )}

              {/* X-Axis Year */}
              <text
                x={col.colX + colWidth / 2}
                y={baselineY + 22}
                textAnchor="middle"
                className={`text-[12px] font-semibold transition-colors duration-200 ${
                  isColActive ? "fill-emerald-700 font-bold" : "fill-slate-500"
                }`}
              >
                {col.year}
              </text>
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
      </svg>

      {/* Interactive Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 px-2">
        {allKeys.map((key) => {
          const isHidden = hiddenKeys.includes(key);
          const isHovered = hoveredKey === key;
          const kc = keyColors[key];

          return (
            <button
              key={`legend-${key}`}
              type="button"
              onClick={() => toggleKey(key)}
              onMouseEnter={() => setHoveredKey(key)}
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
                className="h-2.5 w-2.5 rounded-sm shadow-xs"
                style={{
                  backgroundColor: kc.base,
                  borderTop: `1.5px solid ${kc.top}`,
                  borderRight: `1.5px solid ${kc.side}`
                }}
              />
              <span>{key}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ThreeDStackedBarChart;
