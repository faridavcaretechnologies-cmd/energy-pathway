import { useState } from "react";
import { Bar, BarChart, CartesianGrid, LabelList, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartTooltip from "./ChartTooltip";
import { InteractiveLegend } from "./ChartLegend";
import { axisProps, chartMargin, gridProps } from "./chartTheme";
import { YEARS } from "../../data/baseData";
import { formatNumber } from "../../utils/format";

const TotalBarChart = ({ totalSeries, name, color = "#16A34A", unit = "TWh" }) => {
  const [hidden, setHidden] = useState(false);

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
          >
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

