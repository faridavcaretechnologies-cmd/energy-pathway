import { BoltIcon, MenuIcon, ResetIcon } from "../common/Icons";
const tabs = [
  { id: "demand", label: "Demand" },
  { id: "supply", label: "Supply" },
  { id: "emissions", label: "Emissions" }
];
const Header = ({ activeTab, onTabChange, onToggleSidebar, onReset, changedCount }) => (
  <header className="app_header">
    <button type="button" className="icon_button" onClick={onToggleSidebar} aria-label="Toggle sidebar">
      <MenuIcon />
    </button>
    <div className="header_brand">
      <span className="header_logo"><BoltIcon /></span>
      <div className="hidden min-w-0 sm:block">
        <p className="truncate text-[14px] font-bold leading-[1.2] text-[#222222] lg:text-[16px]">MP Energy Pathways</p>
        <p className="truncate text-[11px] text-[#6B7681] lg:text-[12px]">State Energy Calculator</p>
      </div>
    </div>
    <nav className="header_tabs mx-auto">
      {tabs.map((tab) => (
        <button key={tab.id} type="button" onClick={() => onTabChange(tab.id)} className={`tab_button ${activeTab === tab.id ? "tab_button_active" : ""}`}>
          {tab.label}
        </button>
      ))}
    </nav>
    <span className="location_tag hidden xl:flex">Madhya Pradesh</span>
    <button type="button" className="outline_button hidden items-center gap-[6px] md:flex" onClick={onReset} disabled={!changedCount}>
      <ResetIcon />
      Reset to BAU
    </button>
  </header>
);
export default Header;
