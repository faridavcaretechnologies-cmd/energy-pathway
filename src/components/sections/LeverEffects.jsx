import { formatNumber } from "../../utils/format";
const LeverEffects = ({ effects }) => {
  if (!effects.length) return <div className="empty_state">All levers are at BAU. Click a lever level on the left to see its effect on 2050 emissions.</div>;
  const top = effects.slice(0, 7);
  const max = Math.max(...top.map((item) => Math.abs(item.delta)), 0.0001);
  return (
    <div className="px-[6px]">
      {top.map((item) => {
        const tone = item.delta > 0.05 ? "#DC2626" : item.delta < -0.05 ? "#16A34A" : "#8C99A3";
        return (
          <div key={item.id} className="effect_row">
            <div className="flex items-baseline justify-between gap-[12px]">
              <span className="text-[12px] text-[#0F1B24] lg:text-[13px]">{item.name} <span className="text-[11px] text-[#5F6F7A]">L{item.from}→{item.to}</span></span>
              <span className="text-[12px] font-semibold lg:text-[13px]" style={{ color: tone }}>{item.delta > 0 ? "+" : item.delta < 0 ? "−" : ""}{formatNumber(Math.abs(item.delta), 1)}</span>
            </div>
            <div className="effect_track">
              <span className="effect_fill" style={{ width: `${Math.max(3, (Math.abs(item.delta) / max) * 100)}%`, background: tone }} />
            </div>
          </div>
        );
      })}
      <p className="mt-[6px] text-[12px] text-[#5F6F7A]">{effects.length > 7 ? `${effects.length - 7} more changed levers have smaller effects. ` : ""}Each measured on its own, others at BAU.</p>
    </div>
  );
};
export default LeverEffects;
