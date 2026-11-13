import React from "react";

export const InteractiveLegend = ({ payload, hiddenKeys = [], onToggle }) => {
  if (!payload || !payload.length) return null;

  return (
    <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 pt-2 text-[12px]">
      {payload.map((entry) => {
        const key = entry.dataKey ?? entry.value;
        const name = entry.value ?? entry.dataKey;
        const isHidden = hiddenKeys.includes(key) || (name && hiddenKeys.includes(name));
        const color = entry.color || entry.fill || "#16A34A";

        return (
          <li
            key={key}
            onClick={() => onToggle && onToggle(key, name)}
            className="flex items-center gap-1.5 cursor-pointer select-none transition-all hover:opacity-75"
            style={{ opacity: isHidden ? 0.45 : 1 }}
            title={`Click to ${isHidden ? "show" : "hide"} ${name}`}
          >
            <span
              className="inline-block h-2.5 w-2.5 rounded-[2px] transition-all"
              style={{
                backgroundColor: isHidden ? "#CBD5E1" : color,
                border: isHidden ? "1px solid #94A3B8" : `1px solid ${color}`
              }}
            />
            <span
              style={{
                textDecoration: isHidden ? "line-through" : "none",
                textDecorationThickness: isHidden ? "1.5px" : "auto",
                color: isHidden ? "#8C99A3" : "#374151",
                fontWeight: isHidden ? 400 : 500
              }}
            >
              {name}
            </span>
          </li>
        );
      })}
    </ul>
  );
};

export default InteractiveLegend;

