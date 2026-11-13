import React from "react";
import ChartCard from "../common/ChartCard";
import StackedAreaChart from "../common/StackedAreaChart";
import StackedBarChart from "../common/StackedBarChart";
import TotalBarChart from "../common/TotalBarChart";
import { cleanColors, colors, demandColors, electricityColors, supplyColors } from "../../data/colors";

// Realistic sample dummy data across 2021-2050
const DUMMY_DEMAND = {
  Industry: [230, 290, 370, 470, 590, 730, 910],
  Transport: [110, 140, 185, 245, 320, 410, 520],
  Buildings: [80, 100, 125, 155, 195, 240, 295],
  Agriculture: [50, 58, 66, 75, 84, 93, 102],
  Cooking: [120, 105, 88, 68, 48, 30, 16]
};

const DUMMY_ELECTRICITY = {
  Industry: [55, 85, 130, 195, 280, 390, 540],
  Residential: [35, 50, 72, 102, 142, 190, 250],
  Commercial: [20, 30, 44, 62, 86, 118, 160],
  Agriculture: [22, 28, 35, 43, 52, 62, 74],
  Others: [10, 15, 21, 28, 37, 48, 62]
};

const DUMMY_SUPPLY = {
  "Renewable & clean energy": [45, 95, 190, 340, 560, 860, 1280],
  "Agriculture/waste": [30, 42, 58, 78, 104, 136, 175],
  "Coal": [420, 460, 480, 450, 380, 260, 120],
  "Oil & petroleum products": [160, 185, 205, 215, 200, 160, 105],
  "Natural gas": [50, 65, 80, 95, 105, 110, 100]
};

const DUMMY_CLEAN = {
  Solar: [20, 45, 100, 190, 320, 510, 780],
  Wind: [12, 28, 55, 98, 160, 240, 340],
  Hydro: [30, 32, 35, 38, 42, 46, 50],
  Nuclear: [8, 12, 18, 26, 36, 48, 65]
};

const DUMMY_TOTAL_DEMAND = [590, 693, 834, 1013, 1237, 1503, 1843];
const DUMMY_TOTAL_SUPPLY = [705, 847, 1013, 1178, 1349, 1526, 1780];

const TestChartTab = () => {
  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner explaining the hover animations */}
      <div className="rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-100/70 p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-3 w-3 rounded-full bg-emerald-600 animate-ping" />
              <h2 className="text-lg font-bold text-emerald-950">
                Well-Designed Clean Charts (Interactive Hover Animation & Vibrant Category Colors)
              </h2>
            </div>
            <p className="mt-1 text-sm text-emerald-800">
              Clean 2D design matching the application style. Hover over <strong>any individual stack segment, area layer, or legend item</strong> to see it smoothly animate, elevate with a crisp border, and gracefully dim all other categories.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white">
              Green Energy = Lush Green
            </span>
            <span className="rounded-lg bg-amber-500 px-3 py-1 text-xs font-semibold text-white">
              Solar = Radiant Gold
            </span>
          </div>
        </div>
      </div>

      {/* Full width total bar chart */}
      <ChartCard title="Total Energy Demand (Full Width Bar Chart)" unit="TWh / year" wide>
        <TotalBarChart totalSeries={DUMMY_TOTAL_DEMAND} name="Total Energy Demand" color={colors.orange} unit="TWh" />
      </ChartCard>

      {/* Two columns grid */}
      <div className="content_grid">
        {/* Chart 1: Energy demand by sector (Stacked Area) */}
        <ChartCard title="Energy demand by sector (Stacked Area with Layer Hover Animation)" unit="TWh / year">
          <StackedAreaChart series={DUMMY_DEMAND} colorMap={demandColors} unit="TWh" />
        </ChartCard>

        {/* Chart 2: Electricity demand by sector (Stacked Bar) */}
        <ChartCard title="Electricity demand by sector (Stacked Bar with Segment Hover Glow)" unit="TWh / year">
          <StackedBarChart series={DUMMY_ELECTRICITY} colorMap={electricityColors} unit="TWh" showTotal={true} />
        </ChartCard>
      </div>

      {/* Supply Section */}
      <ChartCard title="Total Primary Energy Supply (Full Width Bar Chart)" unit="TWh / year" wide>
        <TotalBarChart totalSeries={DUMMY_TOTAL_SUPPLY} name="Total Primary Energy Supply" color={colors.green} unit="TWh" />
      </ChartCard>

      <div className="content_grid">
        {/* Chart 3: Primary energy supply */}
        <ChartCard title="Primary energy supply (Vibrant Green for Clean Energy)" unit="TWh / year">
          <StackedAreaChart series={DUMMY_SUPPLY} colorMap={supplyColors} unit="TWh" />
        </ChartCard>

        {/* Chart 4: Renewable & clean energy supply */}
        <ChartCard title="Renewable & clean energy supply (Category Colors: Solar Gold, Wind Teal, Hydro Blue)" unit="TWh / year">
          <StackedBarChart series={DUMMY_CLEAN} colorMap={cleanColors} unit="TWh" showTotal={true} />
        </ChartCard>
      </div>
    </div>
  );
};

export default TestChartTab;
