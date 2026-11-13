import { useState } from "react";
import { Bar, BarChart, CartesianGrid, LabelList, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartTooltip from "./ChartTooltip";
import { InteractiveLegend } from "./ChartLegend";
import { axisProps, chartMargin, gridProps } from "./chartTheme";
import { YEARS } from "../../data/baseData";
import { formatNumber } from "../../utils/format";

const StackedBarChart = ({ series, colorMap, unit, showTotal = false }) => {
  const [hiddenKeys, setHiddenKeys] = useState([]);
  const keys = Object.keys(series);
  const visibleKeys = keys.filter((k) => !hiddenKeys.includes(k));
  const topKey = visibleKeys[visibleKeys.length - 1];

  const rows = YEARS.map((year, i) => {
    const row = { year };
    let total = 0;
    keys.forEach((key) => {
      const val = Number(series[key]?.[i] ?? 0);
      row[key] = val;
      if (!hiddenKeys.includes(key)) {
        total += val;
      }
    });
    row._total = Math.round(total);
    return row;
  });

  const toggleKey = (key, name) => {
    setHiddenKeys((prev) => {
      const match = prev.includes(key) ? key : (name && prev.includes(name) ? name : null);
      if (match) {
        return prev.filter((k) => k !== key && k !== name);
      }
      return [...prev, key];
    });
  };

  const margin = showTotal ? { ...chartMargin, top: 16 } : chartMargin;

  return (
    <div className="chart_box">
      <ResponsiveContainer>
        <BarChart data={rows} margin={margin}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="year" {...axisProps} />
          <YAxis {...axisProps} />
          <Tooltip content={<ChartTooltip unit={unit} />} cursor={{ fill: "#F4F6F8" }} />
          <Legend content={<InteractiveLegend hiddenKeys={hiddenKeys} onToggle={toggleKey} />} />
          {keys.map((key) => {
            const isTop = showTotal && key === topKey;
            return (
              <Bar
                key={key}
                dataKey={key}
                name={key}
                stackId="stack"
                fill={colorMap[key]}
                maxBarSize={34}
                hide={hiddenKeys.includes(key)}
              >
                {isTop && (
                  <LabelList
                    dataKey="_total"
                    position="top"
                    formatter={(v) => (v ? formatNumber(v) : "")}
                    style={{ fontSize: 10, fill: "#4A5866", fontWeight: 700 }}
                  />
                )}
              </Bar>
            );
          })}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StackedBarChart;
