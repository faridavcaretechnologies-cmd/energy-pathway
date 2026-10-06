import { useState } from "react";
import LeverGroup from "../levers/LeverGroup";
import { leverGroups } from "../../data/levers";
import { SCENARIOS } from "../../data/baseData";
const Sidebar = ({ isOpen, levels, gdpCase, scenarioKey, changedCount, onLeverChange, onGdpChange, onScenarioChange, onClose }) => {
  const [openGroup, setOpenGroup] = useState(leverGroups[0].group);
  return (
    <>
      {isOpen && <div className="overlay" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="sidebar_section">
          <p className="sidebar_title">GDP</p>
          <div className="sidebar_panel">
            <p className="mb-[8px] text-[11px] font-semibold text-[#5F6F7A]">Growth of economy</p>
            <div className="segment_group grid-cols-2">
              {[{ key: "medium", level: 1 }, { key: "high", level: 2 }].map((item) => (
                <button key={item.key} type="button" onClick={() => onGdpChange(item.key)} className={`segment_button ${gdpCase === item.key ? "segment_button_active" : ""}`}>{item.level}</button>
              ))}
            </div>
            <p className="mt-[8px] text-[12px] text-[#5F6F7A]">{gdpCase === "high" ? "Level 2: high growth path" : "Level 1: medium growth path"}</p>
          </div>
        </div>
        <div className="sidebar_section">
          <p className="sidebar_title">Scenario</p>
          <div className="segment_group grid-cols-4">
            {Object.entries(SCENARIOS).map(([key, scenario]) => (
              <button key={key} type="button" onClick={() => onScenarioChange(key)} className={`segment_button ${scenarioKey === key ? "segment_button_active" : ""}`}>
                <span className="block">{scenario.name}</span>
                <span className="block text-[10px] font-normal text-[#8C99A3]">Level {scenario.lvl}</span>
              </button>
            ))}
          </div>
          <p className="mt-[8px] text-[12px] leading-[1.45] text-[#5F6F7A]">{scenarioKey ? SCENARIOS[scenarioKey].desc : "Custom pathway: a mix of lever levels you set."}</p>
        </div>
        <p className="px-[16px] pb-[6px] pt-[14px] text-[12px] font-semibold text-[#5F6F7A]">{changedCount} {changedCount === 1 ? "lever" : "levers"} changed from BAU</p>
        {leverGroups.map((group) => (
          <LeverGroup key={group.group} group={group} levels={levels} isOpen={openGroup === group.group} onToggle={() => setOpenGroup(openGroup === group.group ? null : group.group)} onChange={onLeverChange} />
        ))}
      </aside>
    </>
  );
};
export default Sidebar;
