import { ChevronIcon } from "../common/Icons";
const LeverItem = ({ lever, level, color, isOpen, onToggle, onChange }) => {
  const changed = level !== lever.levels.bau;
  return (
    <div className={`lever_item ${changed ? "lever_item_changed" : ""}`} style={{ borderLeftColor: color }}>
      <button type="button" className="lever_item_header" onClick={onToggle} aria-expanded={isOpen}>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-medium leading-[1.3] text-[#0F1B24]">{lever.name}</span>
          {lever.note && <span className="block text-[11px] text-[#9A5B00]">{lever.note}</span>}
        </span>
        <span className={`level_badge ${changed ? "level_badge_changed" : ""}`}>{level}</span>
        <span className="text-[#5F6F7A]"><ChevronIcon open={isOpen} /></span>
      </button>
      {isOpen && (
        <div className="px-[10px] pb-[10px]">
          <div className="flex gap-[4px]">
            {lever.desc.map((_, index) => (
              <button key={index} type="button" onClick={() => onChange(lever.id, index + 1)} className={`level_button ${level === index + 1 ? "level_button_active" : ""}`} title={lever.desc[index] || undefined} aria-label={`${lever.name}, level ${index + 1}`}>
                {index + 1}
                {lever.levels.bau === index + 1 && <span className="level_base_dot" title="BAU level" />}
              </button>
            ))}
          </div>
          <p className="level_description level_description_active mt-[8px]">
            <span className="level_number">{level}</span>
            <span className={lever.desc[level - 1] ? "" : "italic text-[#8C99A3]"}>{lever.desc[level - 1] || "No description in the model"}</span>
          </p>
        </div>
      )}
    </div>
  );
};
export default LeverItem;
