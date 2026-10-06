import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartTooltip from "./ChartTooltip";
import { axisProps, chartMargin, gridProps, legendProps } from "./chartTheme";
import { levelColors } from "../../data/colors";
import { YEARS } from "../../data/baseData";
const LevelLineChart = ({ data, selected, height = "chart_box" }) => {
  const active = selected || 2;
  const names = data.L.map((_, j) => `Level ${j + 1}${selected === j + 1 ? " (your setting)" : ""}`);
  const rows = YEARS.map((year, i) => ({ year, ...Object.fromEntries(data.L.map((series, j) => [`level${j + 1}`, series[i]])) }));
  return (
    <div className={height}>
      <ResponsiveContainer>
        <LineChart data={rows} margin={chartMargin}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="year" {...axisProps} />
          <YAxis {...axisProps} />
          <Tooltip content={<ChartTooltip unit={data.unit} digits={data.dec} />} />
          <Legend {...legendProps} />
          {data.L.map((_, j) => (
            <Line key={j} type="monotone" dataKey={`level${j + 1}`} name={names[j]} stroke={levelColors[j]} strokeWidth={active === j + 1 ? 3 : 1.6} strokeDasharray={active === j + 1 ? "" : "5 4"} dot={active === j + 1 ? { r: 3 } : false} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
export default LevelLineChart;
