import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartTooltip from "./ChartTooltip";
import { axisProps, chartMargin, gridProps, legendProps } from "./chartTheme";
import { YEARS } from "../../data/baseData";
const StackedAreaChart = ({ series, colorMap, unit }) => {
  const keys = Object.keys(series);
  const rows = YEARS.map((year, i) => ({ year, ...Object.fromEntries(keys.map((key) => [key, series[key][i]])) }));
  return (
    <div className="chart_box">
      <ResponsiveContainer>
        <AreaChart data={rows} margin={chartMargin}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="year" {...axisProps} />
          <YAxis {...axisProps} />
          <Tooltip content={<ChartTooltip unit={unit} />} />
          <Legend {...legendProps} />
          {keys.map((key) => <Area key={key} type="monotone" dataKey={key} name={key} stackId="stack" stroke={colorMap[key]} fill={colorMap[key]} fillOpacity={0.8} />)}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
export default StackedAreaChart;
