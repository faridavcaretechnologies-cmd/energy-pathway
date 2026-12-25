import ChartInfo from "./ChartInfo";

const ChartCard = ({ title, subtitle, unit, info, wide = false, source, action, children }) => (
  <section className={`card ${wide ? "card_wide" : ""}`}>
    <div className="card_header flex-wrap sm:flex-nowrap">
      <div className="min-w-0 w-full sm:w-auto">
        <h2 className="card_title flex items-center gap-1"><span>{title}</span><ChartInfo title={title} subtitle={subtitle} unit={unit} text={info} /></h2>
        {subtitle && <p className="card_subtitle">{subtitle}</p>}
      </div>
      {unit && <span className="card_unit ml-auto shrink-0">{unit}</span>}
    </div>
    {action}
    <div className="card_body">{children}</div>
    {source && <p className="card_source">Source: MPSEC Excel, sheet {source}</p>}
  </section>
);
export default ChartCard;
