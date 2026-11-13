import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartTooltip from "./ChartTooltip";
import { InteractiveLegend } from "./ChartLegend";
import { axisProps, chartMargin, gridProps } from "./chartTheme";
import { YEARS } from "../../data/baseData";
import { formatNumber } from "../../utils/format";

const TotalBarChart = ({ totalSeries, name, color = "#16A34A", unit = "TWh" }) => {
  const [hidden, setHidden] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const rows = YEARS.map((year, i) => ({
    year,
    total: Math.round(Number(totalSeries?.[i] ?? 0))
  }));

  const margin = { ...chartMargin, top: 20 };

  return (
    <div className="chart_box">
      <ResponsiveContainer>
        <BarChart data={rows} margin={margin}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="year" {...axisProps} />
          <YAxis {...axisProps} />
          <Tooltip content={<ChartTooltip unit={unit} digits={0} />} cursor={{ fill: "#F4F6F8" }} />
          <Legend
            content={
              <InteractiveLegend
                hiddenKeys={hidden ? [name] : []}
                onToggle={() => setHidden((prev) => !prev)}
              />
            }
          />
          <Bar
            dataKey="total"
            name={name}
            fill={color}
            radius={[5, 5, 0, 0]}
            maxBarSize={44}
            hide={hidden}
            isAnimationActive={true}
            animationDuration={600}
          >
            {rows.map((entry, index) => {
              const isHovered = hoveredIndex === index;
              return (
                <Cell
                  key={`cell-total-${index}`}
                  fill={color}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  style={{
                    transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                    filter: isHovered ? "brightness(1.15) drop-shadow(0 4px 8px rgba(0,0,0,0.2))" : "none",
                    cursor: "pointer"
                  }}
                />
              );
            })}
            <LabelList
              dataKey="total"
              position="top"
              formatter={(v) => (v ? formatNumber(v) : "")}
              style={{ fontSize: 11, fill: "#4A5866", fontWeight: 700 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TotalBarChart;

