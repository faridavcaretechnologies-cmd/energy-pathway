import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { getSectorPalette, usePrefersReducedMotion } from "./chartColorUtils";
import { DEMAND_SECTOR_ORDER } from "./chartTheme";
import { formatNumber } from "../../utils/format";

export default function InlineSectorPie({ x, y, width, height, series, index, year, title = "Energy Demand by Sector", unit = "TWh", reportedTotal, shareLabel = "of total" }) {
  const id = useId().replace(/:/g, "");
  const reducedMotion = usePrefersReducedMotion();
  const [active, setActive] = useState(null);
  useEffect(() => {
    const clear = () => setActive(null);
    window.addEventListener("scroll", clear, true);
    window.addEventListener("resize", clear);
    return () => { window.removeEventListener("scroll", clear, true); window.removeEventListener("resize", clear); };
  }, []);
  const show = (event, row) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const px = event.clientX || bounds.left + bounds.width / 2;
    const py = event.clientY || bounds.top;
    setActive({ ...row, left: Math.max(8, Math.min(px + 16, window.innerWidth - 268)), top: Math.max(8, Math.min(py - 110, window.innerHeight - 120)) });
  };
  const keys = Object.keys(series || {});
  const order = [...keys.filter(k => !DEMAND_SECTOR_ORDER.includes(k)), ...DEMAND_SECTOR_ORDER.filter(k => keys.includes(k))];
  const rows = order.map(name => ({ name, value: Number(series[name]?.[index]) || 0, palette: getSectorPalette(name) })).filter(row => Number.isFinite(row.value) && row.value !== 0);
  const total = rows.reduce((sum, row) => sum + Math.abs(row.value), 0);
  const netTotal = rows.reduce((sum, row) => sum + row.value, 0);
  const hasNegative = rows.some(row => row.value < 0);
  if (!total) return null;
  const rx = Math.max(18, width * 0.62), ry = rx * 0.62, depth = Math.max(8, rx * 0.32);
  const cx = x + width / 2, cy = y + height - ry - depth;
  let angle = -Math.PI / 2;
  const slices = rows.map(row => {
    const start = angle;
    angle += Math.abs(row.value) / total * Math.PI * 2;
    // Two arcs also support a single sector occupying the entire pie.
    const mid = (start + angle) / 2;
    const point = a => `${cx + rx * Math.cos(a)} ${cy + ry * Math.sin(a)}`;
    return { ...row, mid, path: `M ${cx} ${cy} L ${point(start)} A ${rx} ${ry} 0 0 1 ${point(mid)} A ${rx} ${ry} 0 0 1 ${point(angle)} Z` };
  });
  const sliceStyle = row => {
    const selected = active?.name === row.name;
    const distance = Math.min(12, rx * 0.08);
    return {
      cursor: "pointer",
      transform: selected ? `translate(${Math.cos(row.mid) * distance}px, ${Math.sin(row.mid) * distance * 0.5 - 6}px)` : "translate(0px, 0px)",
      filter: selected ? "brightness(1.13) saturate(1.12)" : active ? "saturate(0.78) brightness(0.94)" : "none",
      transition: reducedMotion ? "none" : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1), filter 220ms ease"
    };
  };
  return <><g className="inline-sector-pie" onMouseLeave={() => setActive(null)}>
    <defs><pattern id={id + "_deduction"} width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#FEF2F2" /><circle cx="2" cy="2" r="1.2" fill="#DC2626" /></pattern></defs>
    <defs>{slices.map((row, i) => <linearGradient key={row.name} id={`${id}_${i}`} x2="0" y2="1"><stop stopColor={row.palette.topLight} /><stop offset="0.45" stopColor={row.palette.frontTop} /><stop offset="1" stopColor={row.palette.front} /></linearGradient>)}</defs>
    <defs>{slices.map((row, i) => <linearGradient key={row.name} id={`${id}_side_${i}`} x2="0" y2="1"><stop stopColor={row.palette.front} /><stop offset="0.5" stopColor={row.palette.side} /><stop offset="1" stopColor={row.palette.sideBottom} /></linearGradient>)}</defs>
    <ellipse cx={cx} cy={cy+depth/2} rx={rx+16} ry={ry+depth/2+14} fill="transparent" />
    <ellipse cx={cx+3} cy={cy+depth+ry} rx={rx} ry={5} fill="#10284B" opacity="0.15" />
    {Array.from({ length: Math.ceil(depth) }, (_, n) => <g key={n} transform={`translate(0 ${depth-n})`} aria-hidden="true">{slices.map((row, i) => <path key={row.name} d={row.path} fill={`url(#${id}_side_${i})`} onMouseEnter={event => show(event, row)} onMouseMove={event => show(event, row)} onClick={event => { event.stopPropagation(); show(event, row); }} style={sliceStyle(row)} />)}</g>)}
    {slices.map((row, i) => {
      const detail = `${year} · ${row.name}: ${formatNumber(row.value, 2)} ${unit} (${formatNumber(Math.abs(row.value) / total * 100, 1)}%)`;
      return <path key={row.name} d={row.path} fill={row.value < 0 ? `url(#${id}_deduction)` : `url(#${id}_${i})`} stroke={active?.name === row.name ? row.palette.highlight : "white"} strokeWidth={active?.name === row.name ? 1.8 : 0.8} role="button" tabIndex={0} aria-label={detail}
        onMouseEnter={event => show(event, row)} onMouseMove={event => show(event, row)}
        onFocus={event => show(event, row)} onBlur={() => setActive(null)} onClick={event => { event.stopPropagation(); show(event, row); }}
        onKeyDown={event => {
          if (event.key === "Enter" || event.key === " ") { event.preventDefault(); show(event, row); }
          if (event.key === "Escape") setActive(null);
        }} style={sliceStyle(row)} />;
    })}
    <g pointerEvents="none">
      {slices.filter(row => row.value < 0).map(row => {
        const labelX = cx + Math.cos(row.mid) * rx * 0.72;
        const labelY = cy + Math.sin(row.mid) * ry * 0.72;
        return <g key={row.name} style={sliceStyle(row)}><rect x={labelX-30} y={labelY-12} width={60} height={24} rx={6} fill="#B91C1C" /><text x={labelX} y={labelY+4} textAnchor="middle" fill="white" fontSize={11} fontWeight={700}>{formatNumber(row.value, 1)}</text></g>;
      })}
      <rect x={cx-58} y={cy-ry-46} width={116} height={26} rx={13} fill="#E0F2FE" />
      <text x={cx} y={cy-ry-28} textAnchor="middle" fill="#075985" fontSize={14} fontWeight={800}>Year {year}</text>
      <text x={cx} y={cy-ry-7} textAnchor="middle" fill="#10284B" fontSize={12} fontWeight={700}>{hasNegative ? "Net " : ""}{formatNumber(reportedTotal ?? netTotal, 0)} {unit}</text>
    </g>
  </g>
    {active && createPortal(
      <div className="sector-pie-tooltip" role="tooltip" style={{ left: active.left, top: active.top }}>
        <div className="sector-pie-tooltip-year">{year} · {title}</div>
        {hasNegative && <div className="mb-2 text-[11px] text-slate-500">Slice size uses absolute values; dotted slices subtract.</div>}
        <div className="sector-pie-tooltip-value"><span style={{ background: active.palette.front }} /><strong>{active.name}</strong></div>
        <div className="sector-pie-tooltip-numbers"><b>{formatNumber(active.value, 2)} {unit}</b><span>{formatNumber(Math.abs(active.value) / total * 100, 1)}% {hasNegative ? "of absolute contributions" : shareLabel}</span></div>
      </div>, document.body
    )}
  </>;
}
