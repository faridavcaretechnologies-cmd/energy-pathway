import { useMemo, useState } from "react";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";
import DemandTab from "../components/tabs/DemandTab";
import SupplyTab from "../components/tabs/SupplyTab";
import EmissionsTab from "../components/tabs/EmissionsTab";
import { allLevers, levelsFor } from "../data/levers";
import { matchScenario, runModel } from "../data/model";
const isDesktop = () => typeof window !== "undefined" && window.innerWidth >= 1024;
const HomePage = () => {
  const [activeTab, setActiveTab] = useState("demand");
  const [sidebarOpen, setSidebarOpen] = useState(isDesktop);
  const [levels, setLevels] = useState(() => levelsFor("bau"));
  const [gdpCase, setGdpCase] = useState("high");
  const result = useMemo(() => runModel(levels, gdpCase), [levels, gdpCase]);
  const bau = useMemo(() => runModel(levelsFor("bau"), gdpCase), [gdpCase]);
  const scenarioKey = matchScenario(levels);
  const changedCount = allLevers.filter((lever) => levels[lever.id] !== lever.levels.bau).length;
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0 });
  };
  return (
    <div className="min-h-screen">
      <Header activeTab={activeTab} onTabChange={handleTabChange} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} onReset={() => setLevels(levelsFor("bau"))} changedCount={changedCount} />
      <Sidebar isOpen={sidebarOpen} levels={levels} gdpCase={gdpCase} scenarioKey={scenarioKey} changedCount={changedCount} onLeverChange={(id, level) => setLevels((current) => ({ ...current, [id]: level }))} onGdpChange={setGdpCase} onScenarioChange={(key) => setLevels(levelsFor(key))} onClose={() => setSidebarOpen(false)} />
      <main className={`main_content ${sidebarOpen ? "lg:pl-[320px]" : ""}`}>
        {activeTab === "demand" && <DemandTab result={result} levels={levels} />}
        {activeTab === "supply" && <SupplyTab result={result} levels={levels} />}
        {activeTab === "emissions" && <EmissionsTab result={result} bau={bau} levels={levels} gdpCase={gdpCase} scenarioKey={scenarioKey} />}
      </main>
    </div>
  );
};
export default HomePage;
