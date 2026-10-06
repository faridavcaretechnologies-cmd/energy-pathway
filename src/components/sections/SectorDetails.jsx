import { useState } from "react";
import ChartCard from "../common/ChartCard";
import SubTabs from "../common/SubTabs";
import LevelLineChart from "../common/LevelLineChart";
import StackedLevelBars from "../common/StackedLevelBars";
import { SectorIcon } from "../common/Icons";
import { LEVEL_DATA } from "../../data/levelData";
import { sectorGroups } from "../../data/sectorViews";
const SectorDetails = ({ levels }) => {
  const [groupIndex, setGroupIndex] = useState(0);
  const [lastView, setLastView] = useState(sectorGroups.map((group) => group.items[0].id));
  const group = sectorGroups[groupIndex];
  const view = group.items.find((item) => item.id === lastView[groupIndex]);
  const levelData = view.type === "level" ? LEVEL_DATA[view.id] : null;
  const leverId = levelData ? levelData.lever : view.lever;
  const selected = leverId == null ? null : levels[leverId];
  const title = levelData ? levelData.title : view.title;
  const subtitle = levelData ? (selected ? `By ambition level. Solid line = Level ${selected}, your current lever setting` : "By ambition level") : view.subtitle;
  const tabs = (
    <>
      <div className="category_tabs">
        {sectorGroups.map((item, index) => (
          <button key={item.name} type="button" onClick={() => setGroupIndex(index)} className={`category_button ${groupIndex === index ? "category_button_active" : ""}`}>
            <SectorIcon name={item.icon} />
            <span>{item.name}</span>
            <span className="category_count">{item.items.length}</span>
          </button>
        ))}
      </div>
      <SubTabs tabs={group.items} active={view.id} onChange={(id) => setLastView(lastView.map((value, index) => (index === groupIndex ? id : value)))} />
    </>
  );
  return (
    <ChartCard title={title} subtitle={subtitle} unit={levelData ? levelData.unit : view.unit} source={levelData ? levelData.src : view.src} action={tabs} wide>
      {levelData ? <LevelLineChart data={levelData} selected={selected} /> : <StackedLevelBars view={view} selected={selected} />}
    </ChartCard>
  );
};
export default SectorDetails;
