// import StatCard from "../common/StatCard";
import ChartCard from "../charts3d/ChartCard";
import Custom3DBar from "../charts3d/Custom3DBar";
import Custom3DStackedArea from "../charts3d/Custom3DStackedArea";
import GradientLineChart from "../charts3d/GradientLineChart";
import { YEARS } from "../../data/baseData";
// import { colors } from "../../data/colors";
import "../charts3d/glossyCharts.css";

const EmissionsTab = ({ result }) => (
  <>
    {/* Summary boxes retained for later use.
<div className="stat_grid">
      <StatCard label="Total Emissions" series={result.emissions} unit="million tonne CO₂e" digits={2} color={colors.red} />
      <StatCard label="Per Capita Emissions" series={result.emissionsPerPerson} unit="tonne CO₂e / person" digits={2} color={colors.blue} />
    </div>
*/}
    <div className="content_grid">
      <ChartCard wide className="glossy-chart col-span-full" title="Total Emissions" unit="million tonne CO₂e">
        <Custom3DBar flat sectorSeries={{ ...result.emissionsByGas, "Biofuel credits": result.biofuelCredits || [] }} breakdownTitle="Emissions and biofuel credits" pieShareLabel="of absolute contributions" series={result.emissions} years={YEARS} name="Total Emissions" unit="million tonne CO₂e" yAxisLabel="Emissions (million tonne CO₂e)" height={410} />
      </ChartCard>
      <ChartCard className="glossy-chart" title="Emissions by Gas" unit="million tonne CO₂e" info="CO₂, CH₄ and N₂O above zero, with negative biofuel credits below zero. Measured in million tonne CO₂e. Per-capita emissions are shown separately in tonne CO₂e / person.">
        <p className="px-4 pt-2 text-xs text-slate-500 lg:px-6">Gases appear above zero; biofuel credits below zero reduce the net total.</p>
        {Object.values(result.emissionsByGas || {}).some(values => values.some(value => value != null)) ? <Custom3DStackedArea glossy signed netTotals={result.emissions} series={{ ...result.emissionsByGas, "Biofuel credits": result.biofuelCredits || [] }} years={YEARS} sectorOrder={["CO₂", "CH₄", "N₂O", "Biofuel credits"]} unit="million tonne CO₂e" yAxisLabel="Emissions (million tonne CO₂e)" height={410} /> : <p className="flex h-[410px] items-center justify-center text-sm text-slate-500">Gas breakdown is not available.</p>}
      </ChartCard>
      <ChartCard className="glossy-chart" title="Per Capita Emissions" unit="tonne CO₂e / person">
        <GradientLineChart glossy series={result.emissionsPerPerson} years={YEARS} name="Per Capita Emissions" unit="tonne CO₂e / person" tooltipUnit="tonne CO₂e / person" yAxisLabel="Emissions (tonne CO₂e / person)" height={410} />
      </ChartCard>
    </div>
  </>
);

export default EmissionsTab;
