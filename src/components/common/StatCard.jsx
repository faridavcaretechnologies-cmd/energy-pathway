const StatCard = ({ label, value, unit, note, color = "#16A34A" }) => (
  <div className="stat_card" style={{ borderLeftColor: color }}>
    <p className="stat_label">{label}</p>
    <p className="stat_value">
      {value}
      {unit && <span className="ml-[4px] text-[12px] font-medium text-[#6B7681] lg:text-[14px]">{unit}</span>}
    </p>
    {note && <p className="stat_note">{note}</p>}
  </div>
);
export default StatCard;
