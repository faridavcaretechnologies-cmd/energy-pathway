export const formatNumber = (value, digits = 0) => Number(value).toLocaleString("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits });
export const percentChange = (value, base) => (value / base - 1) * 100;
export const formatSigned = (value, digits = 1) => {
  if (Math.abs(value) < 0.5 / 10 ** digits) return "0";
  return `${value > 0 ? "+" : "−"}${formatNumber(Math.abs(value), digits)}`;
};
export const timesText = (series) => `${formatNumber(series[series.length - 1] / series[0], 1)}× the 2021 level`;
export const fromText = (start, end, unit) => `${end >= start ? "Up from" : "Down from"} ${formatNumber(start)}${unit} in 2021`;
