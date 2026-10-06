import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartTooltip from "./ChartTooltip";
import { axisProps, chartMargin, gridProps, legendProps } from "./chartTheme";
import { YEARS } from "../../data/baseData";
const StaticLineChart = ({ data }) => {
  const keys = Object.keys(data.S);
  const rows = YEARS.map((year, i) => ({ year, ...Object.fromEntries(keys.map((key) => [key, data.S[key][i]])) }));
  return (
    <div className="chart_box">
      <ResponsiveContainer>
        <LineChart data={rows} margin={chartMargin}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="year" {...axisProps} />
          <YAxis {...axisProps} />
          <Tooltip content={<ChartTooltip unit={data.unit} digits={data.dec} />} />
          <Legend {...legendProps} />
          {keys.map((key, j) => <Line key={key} type="monotone" dataKey={key} name={key} stroke={data.colors[j]} strokeWidth={2} dot={{ r: 3 }} />)}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
export default StaticLineChart;
