import React, { useState, useEffect, useMemo, useRef } from "react";
import { get3DFaceColors, get3DOffset, formatVal, adjustBrightness } from "./threeDUtils";

const DEFAULT_YEARS = [2021, 2025, 2028, 2035, 2040, 2045, 2050];

const ThreeDStackedAreaChart = ({
  series = {},
  colorMap = {},
  years = DEFAULT_YEARS,
  unit = "TWh",
  depth = 20,
  angle = 35,
  height = 340,
  animated = true
}) => {
  const containerRef = useRef(null);
  const [hiddenKeys, setHiddenKeys] = useState([]);
  const [hoveredKey, setHoveredKey] = useState(null);
  const [hoveredYearIdx, setHoveredYearIdx] = useState(null);
  const [animProgress, setAnimProgress] = useState(animated ? 0 : 1);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0, visible: false, data: null });

  const { dx, dy } = useMemo(() => get3DOffset(depth, angle), [depth, angle]);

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

  // Yearly totals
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

  const ticks = useMemo(() => {
    const steps = 4;
    return Array.from({ length: steps + 1 }, (_, i) => Math.round((maxTotal / steps) * i));
  }, [maxTotal]);

  const colCount = years.length || 1;
  const stepX = chartWidth / (colCount - 1);
  const xCoords = useMemo(() => years.map((_, i) => padLeft + i * stepX), [years, padLeft, stepX]);

  // Calculate coordinates for stacked layers
  const layers = useMemo(() => {
    const layerStacks = [];
    const currentAccum = new Array(years.length).fill(0);

    visibleKeys.forEach((key, keyIdx) => {
      const kc = keyColors[key];
      const bottomPoints = [];
      const topPoints = [];
      const top3DPoints = [];

      years.forEach((_, yearIdx) => {
        const val = Number(series[key]?.[yearIdx]) || 0;
        const targetHeight = maxTotal > 0 ? (val / maxTotal) * chartHeight : 0;
        const currentHeight = targetHeight * animProgress;

        const x = xCoords[yearIdx];
        const yBottom = baselineY - currentAccum[yearIdx];
        const yTop = yBottom - currentHeight;

        bottomPoints.push({ x, y: yBottom });
        topPoints.push({ x, y: yTop });
        top3DPoints.push({ x: x + dx, y: yTop - dy });

        currentAccum[yearIdx] += currentHeight;
      });

      // Front polygon path: top points left-to-right, then bottom points right-to-left
      let frontD = `M ${topPoints[0].x} ${topPoints[0].y}`;
      for (let i = 1; i < topPoints.length; i++) {
        frontD += ` L ${topPoints[i].x} ${topPoints[i].y}`;
      }
      for (let i = bottomPoints.length - 1; i >= 0; i--) {
        frontD += ` L ${bottomPoints[i].x} ${bottomPoints[i].y}`;
      }
      frontD += " Z";

      // Top 3D Ribbon path along top boundary
      let topRibbonD = `M ${topPoints[0].x} ${topPoints[0].y}`;
      for (let i = 1; i < topPoints.length; i++) {
        topRibbonD += ` L ${topPoints[i].x} ${topPoints[i].y}`;
      }
      topRibbonD += ` L ${top3DPoints[top3DPoints.length - 1].x} ${top3DPoints[top3DPoints.length - 1].y}`;
      for (let i = top3DPoints.length - 2; i >= 0; i--) {
        topRibbonD += ` L ${top3DPoints[i].x} ${top3DPoints[i].y}`;
      }
      topRibbonD += " Z";

      // Right 3D Cap polygon (at final year 2050)
      const lastTop = topPoints[topPoints.length - 1];
      const lastBottom = bottomPoints[bottomPoints.length - 1];
      const rightCapD = `M ${lastTop.x} ${lastTop.y} L ${lastTop.x + dx} ${lastTop.y - dy} L ${lastBottom.x + dx} ${lastBottom.y - dy} L ${lastBottom.x} ${lastBottom.y} Z`;

      layerStacks.push({
        key,
        frontD,
        topRibbonD,
        rightCapD,
        colors: kc,
        topPoints,
        bottomPoints,
        isTopLayer: keyIdx === visibleKeys.length - 1
      });
    });

    return layerStacks;
  }, [visibleKeys, keyColors, series, years, maxTotal, chartHeight, animProgress, xCoords, baselineY, dx, dy]);

  const toggleKey = (k) => {
    setHiddenKeys((prev) => (prev.includes(k) ? prev.filter((item) => item !== k) : [...prev, k]));
  };

  const handleMouseMoveChart = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const svgRelX = (mouseX / rect.width) * svgWidth;

    // Find closest year index
    let closestIdx = 0;
    let minDist = 9999;
    xCoords.forEach((x, i) => {
      const dist = Math.abs(svgRelX - x);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = i;
      }
    });

    setHoveredYearIdx(closestIdx);

    const year = years[closestIdx];
    const targetKey = hoveredKey || (visibleKeys.length ? visibleKeys[visibleKeys.length - 1] : null);
    if (!targetKey) return;

    const val = Number(series[targetKey]?.[closestIdx]) || 0;
    const total = totalsByYear[closestIdx] || 0;
    const share = total > 0 ? (val / total) * 100 : 0;

    setTooltipPos({
      x: (xCoords[closestIdx] / svgWidth) * rect.width,
      y: (baselineY / svgHeight) * rect.height - 40,
      visible: true,
      data: {
        key: targetKey,
        year,
        val,
        share,
        total,
        color: keyColors[targetKey]?.base || "#0284C7"
      }
    });
  };

  const handleMouseLeave = () => {
    setHoveredKey(null);
    setHoveredYearIdx(null);
    setTooltipPos((prev) => ({ ...prev, visible: false }));
  };

  return (
    <div
      className="relative w-full select-none"
      ref={containerRef}
      onMouseMove={handleMouseMoveChart}
      onMouseLeave={handleMouseLeave}
    >
      {/* 3D Tooltip */}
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
        className="w-full h-auto overflow-visible cursor-crosshair"
        style={{ filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.03))" }}
      >
        <defs>
          <linearGradient id="areaFloorGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#F8FAFC" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="areaWallGrad" x1="0" y1="0" x2="1" y2="0">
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
          fill="url(#areaWallGrad)"
        />

        {/* 3D Floor Plane */}
        <polygon
          points={`
            ${padLeft},${baselineY} 
            ${padLeft + dx},${baselineY - dy} 
            ${padLeft + chartWidth + dx},${baselineY - dy} 
            ${padLeft + chartWidth},${baselineY}
          `}
          fill="url(#areaFloorGrad)"
          stroke="#E2E8F0"
          strokeWidth="1"
        />

        {/* Horizontal grid lines on back wall */}
        {ticks.map((tickVal, i) => {
          const yPos = maxTotal > 0 ? baselineY - (tickVal / maxTotal) * chartHeight : baselineY;
          return (
            <g key={`area-tick-${i}`}>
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

        {/* Vertical year lines */}
        {xCoords.map((x, i) => (
          <line
            key={`grid-line-x-${i}`}
            x1={x}
            y1={baselineY}
            x2={x}
            y2={padTop + dy}
            stroke="#F1F5F9"
            strokeWidth="1"
            strokeDasharray="2 2"
          />
        ))}

        {/* 3D Area Layers */}
        {layers.map((layer) => {
          const isHovered = hoveredKey === layer.key;
          const isDimmed = hoveredKey !== null && !isHovered;

          return (
            <g
              key={`layer-group-${layer.key}`}
              className="cursor-pointer transition-all duration-200"
              style={{ opacity: isDimmed ? 0.3 : 1 }}
              onMouseEnter={() => setHoveredKey(layer.key)}
            >
              {/* Front Area Polygon */}
              <path
                d={layer.frontD}
                fill={layer.colors.base}
                fillOpacity="0.85"
                stroke={layer.colors.border}
                strokeWidth="1"
                style={{
                  filter: isHovered ? `drop-shadow(0 4px 10px ${layer.colors.base}66)` : "none"
                }}
              />

              {/* 3D Top Ribbon Surface */}
              <path
                d={layer.topRibbonD}
                fill={layer.colors.top}
                stroke={layer.colors.highlight}
                strokeWidth="0.6"
              />

              {/* 3D Right Side Cap */}
              <path
                d={layer.rightCapD}
                fill={layer.colors.side}
                stroke={adjustBrightness(layer.colors.base, -35)}
                strokeWidth="0.5"
              />
            </g>
          );
        })}

        {/* Active year vertical indicator line */}
        {hoveredYearIdx !== null && (
          <g>
            <line
              x1={xCoords[hoveredYearIdx]}
              y1={padTop}
              x2={xCoords[hoveredYearIdx]}
              y2={baselineY}
              stroke="#047857"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            <circle
              cx={xCoords[hoveredYearIdx]}
              cy={baselineY}
              r="4"
              fill="#047857"
            />
          </g>
        )}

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
        {years.map((year, i) => (
          <text
            key={`area-year-${year}`}
            x={xCoords[i]}
            y={baselineY + 22}
            textAnchor="middle"
            className={`text-[12px] font-semibold transition-colors duration-200 ${
              hoveredYearIdx === i ? "fill-emerald-700 font-bold" : "fill-slate-500"
            }`}
          >
            {year}
          </text>
        ))}
      </svg>

      {/* Interactive Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 px-2">
        {allKeys.map((key) => {
          const isHidden = hiddenKeys.includes(key);
          const isHovered = hoveredKey === key;
          const kc = keyColors[key];

          return (
            <button
              key={`legend-area-${key}`}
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

export default ThreeDStackedAreaChart;
