import { formatNumber } from "../../utils/format";
const ChartTooltip = ({ active, payload, label, unit = "", digits = 1 }) => {
  if (!active || !payload || !payload.length) return null;
  const visiblePayload = payload.filter((item) => !item.hide && item.value !== undefined && item.value !== null);
  if (!visiblePayload.length) return null;
  return (
    <div className="rounded-[8px] border-[1px] border-[#DCE1DC] bg-[#FFFFFF] px-[12px] py-[10px] text-[12px] shadow-[0_4px_12px_rgba(34,34,34,0.1)]">
      <p className="mb-[6px] font-semibold text-[#222222]">{label}</p>
      {visiblePayload.map((item) => (
        <div key={item.dataKey} className="flex items-center justify-between gap-[16px] py-[1px]">
          <span className="flex items-center gap-[6px] text-[#4A5866]">
            <span className="h-[8px] w-[8px] rounded-[2px]" style={{ background: item.color || item.fill }} />
            {item.name}
          </span>
          <span className="font-semibold text-[#222222]">{formatNumber(item.value, digits)} {unit}</span>
        </div>
      ))}
      {visiblePayload.length > 1 && (
        <div className="mt-[6px] flex items-center justify-between gap-[16px] border-t border-[#EEF2F4] pt-[6px] font-bold text-[#0F1B24]">
          <span>Total</span>
          <span>
            {formatNumber(
              visiblePayload.reduce((sum, item) => sum + (Number(item.value) || 0), 0),
              digits
            )}{" "}
            {unit}
          </span>
        </div>
      )}
    </div>
  );
};
export default ChartTooltip;
