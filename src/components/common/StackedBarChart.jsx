import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartTooltip from "./ChartTooltip";
import { axisProps, chartMargin, gridProps, legendProps } from "./chartTheme";
import { YEARS } from "../../data/baseData";
const StackedBarChart = ({ series, colorMap, unit }) => {
  const keys = Object.keys(series);
  const rows = YEARS.map((year, i) => ({ year, ...Object.fromEntries(keys.map((key) => [key, series[key][i]])) }));
  return (
    <div className="chart_box">
      <ResponsiveContainer>
        <BarChart data={rows} margin={chartMargin}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="year" {...axisProps} />
          <YAxis {...axisProps} />
          <Tooltip content={<ChartTooltip unit={unit} />} cursor={{ fill: "#F4F6F8" }} />
          <Legend {...legendProps} />
          {keys.map((key) => <Bar key={key} dataKey={key} name={key} stackId="stack" fill={colorMap[key]} maxBarSize={34} />)}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
export default StackedBarChart;
