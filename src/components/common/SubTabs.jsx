const SubTabs = ({ tabs, active, onChange }) => (
  <div className="sub_tabs">
    {tabs.map((tab) => (
      <button key={tab.id} type="button" onClick={() => onChange(tab.id)} className={`sub_tab_button ${active === tab.id ? "sub_tab_button_active" : ""}`}>
        {tab.label}
      </button>
    ))}
  </div>
);
export default SubTabs;
