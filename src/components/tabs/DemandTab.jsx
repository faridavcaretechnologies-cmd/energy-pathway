// import StatCard from "../common/StatCard";
import ChartCard from "../charts3d/ChartCard";
import Custom3DStackedArea from "../charts3d/Custom3DStackedArea";
import { DEMAND_SECTOR_ORDER, ELECTRICITY_SECTOR_ORDER } from "../charts3d/chartTheme";
import { YEARS } from "../../data/baseData";
import "../charts3d/glossyCharts.css";
import Custom3DBar from "../charts3d/Custom3DBar";
// import { colors } from "../../data/colors";

const DemandTab = ({ result, levels }) => {
  const { demand, demandTotal, electricity /*, electricityTotal */ } = result;

  const electricityBySector = {
    Industry: electricity.Industry || [],
    Transport: electricity.Others || [],
    Buildings: (electricity.Residential || []).map(
      (v, i) => (Number(v) || 0) + (Number(electricity.Commercial?.[i]) || 0)
    ),
    Agriculture: electricity.Agriculture || [],
    Cooking: electricity.Cooking || []
  };

  return (
    <>
      {/* Summary boxes retained for later use.
<div className="stat_grid">
        <StatCard label="Energy demand" series={demandTotal} unit="TWh" color={colors.green} />
        <StatCard label="Electricity demand" series={electricityTotal} unit="TWh" color={colors.blue} />
      </div>
*/}
      <div className="content_grid">
        <ChartCard className="glossy-chart" title="Total energy demand" subtitle="Projected Energy Demand (Madhya Pradesh)" unit="TWh / year" wide>
          <Custom3DBar flat series={demandTotal} sectorSeries={demand} years={YEARS} name="Total energy demand" height={410} />
        </ChartCard>
        <ChartCard className="glossy-chart" accentColor="#0891B2" title="Energy demand by sector" unit="TWh / year">
          <Custom3DStackedArea glossy series={demand} years={YEARS} sectorOrder={DEMAND_SECTOR_ORDER} unit="TWh" height={410} />
        </ChartCard>
        <ChartCard className="glossy-chart" accentColor="#84CC36" title="Electricity demand by sector" unit="TWh / year">
          <Custom3DStackedArea glossy series={electricityBySector} years={YEARS} sectorOrder={ELECTRICITY_SECTOR_ORDER} yAxisLabel="Electricity Demand (TWh)" unit="TWh" height={410} />
        </ChartCard>
      </div>
    </>
  );
};
export default DemandTab;
