import { useState } from "react";
import LeverItem from "./LeverItem";
import { ChevronIcon } from "../common/Icons";
import { formatNumber } from "../../utils/format";
const LeverGroup = ({ group, levels, isOpen, onToggle, onChange }) => {
  const [openLever, setOpenLever] = useState(group.levers[0].id);
  const changed = group.levers.filter((lever) => levels[lever.id] !== lever.levels.bau).length;
  const average = group.levers.reduce((total, lever) => total + levels[lever.id], 0) / group.levers.length;
  return (
    <div className="lever_group">
      <button type="button" className="lever_group_header" onClick={onToggle} aria-expanded={isOpen}>
        <span className="h-[8px] w-[8px] shrink-0 rounded-full" style={{ background: group.color }} />
        <span className="flex-1 text-[13px] font-semibold text-[#0F1B24] lg:text-[14px]">{group.group}</span>
        <span className={`text-[11px] ${changed ? "font-semibold text-[#16A34A]" : "text-[#8C99A3]"}`}>{changed ? `${changed} changed` : `avg ${formatNumber(average, 1)}`}</span>
        <span className="text-[#5F6F7A]"><ChevronIcon open={isOpen} /></span>
      </button>
      {isOpen && (
        <div className="pb-[8px]">
          {group.levers.map((lever) => (
            <LeverItem key={lever.id} lever={lever} level={levels[lever.id]} color={group.color} isOpen={openLever === lever.id} onToggle={() => setOpenLever(openLever === lever.id ? null : lever.id)} onChange={onChange} />
          ))}
        </div>
      )}
    </div>
  );
};
export default LeverGroup;
