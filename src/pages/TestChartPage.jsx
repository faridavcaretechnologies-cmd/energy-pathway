import React, { useState } from "react";
import { BoltIcon } from "../components/common/Icons";
import ThreeDColumnChart from "../components/3d/ThreeDColumnChart";
import ThreeDStackedBarChart from "../components/3d/ThreeDStackedBarChart";
import ThreeDStackedAreaChart from "../components/3d/ThreeDStackedAreaChart";
import ThreeDLineChart from "../components/3d/ThreeDLineChart";
import { cleanColors, colors, demandColors, electricityColors, supplyColors } from "../data/colors";

// Realistic data matching Madhya Pradesh State Energy Calculator
const YEARS = [2021, 2025, 2028, 2035, 2040, 2045, 2050];

const DUMMY_TOTAL_DEMAND = [
  { year: 2021, value: 408 },
  { year: 2025, value: 481 },
  { year: 2028, value: 577 },
  { year: 2035, value: 761 },
  { year: 2040, value: 916 },
  { year: 2045, value: 1075 },
  { year: 2050, value: 1248 }
];

const DUMMY_TOTAL_SUPPLY = [
  { year: 2021, value: 512 },
  { year: 2025, value: 620 },
  { year: 2028, value: 745 },
  { year: 2035, value: 980 },
  { year: 2040, value: 1195 },
  { year: 2045, value: 1410 },
  { year: 2050, value: 1680 }
];

const DUMMY_ELECTRICITY = {
  Industry: [55, 85, 130, 195, 280, 390, 540],
  Residential: [35, 50, 72, 102, 142, 190, 250],
  Commercial: [20, 30, 44, 62, 86, 118, 160],
  Agriculture: [22, 28, 35, 43, 52, 62, 74],
  Others: [10, 15, 21, 28, 37, 48, 62]
};

const DUMMY_DEMAND_SECTORS = {
  Industry: [160, 210, 275, 390, 510, 640, 790],
  Transport: [95, 125, 165, 230, 305, 390, 480],
  Buildings: [70, 85, 110, 145, 185, 230, 280],
  Agriculture: [45, 52, 60, 70, 78, 86, 95],
  Cooking: [110, 95, 80, 60, 42, 26, 14]
};

const DUMMY_CLEAN = {
  Solar: [20, 45, 100, 190, 320, 510, 780],
  Wind: [12, 28, 55, 98, 160, 240, 340],
  Hydro: [30, 32, 35, 38, 42, 46, 50],
  Nuclear: [8, 12, 18, 26, 36, 48, 65]
};

const DUMMY_SUPPLY_SOURCES = {
  "Renewable & clean energy": [45, 95, 190, 340, 560, 860, 1280],
  "Agriculture/waste": [30, 42, 58, 78, 104, 136, 175],
  "Coal": [420, 460, 480, 450, 380, 260, 120],
  "Oil & petroleum products": [160, 185, 205, 215, 200, 160, 105],
  "Natural gas": [50, 65, 80, 95, 105, 110, 100]
};

const DUMMY_EMISSIONS_ROWS = YEARS.map((year, i) => ({
  year,
  totalGhg: [142, 158, 172, 185, 176, 148, 98][i],
  energySector: [118, 132, 144, 155, 145, 118, 72][i],
  nonEnergyGhg: [24, 26, 28, 30, 31, 30, 26][i]
}));

const DUMMY_EMISSIONS_LINES = [
  { key: "totalGhg", name: "Total GHG Emissions", color: "#DC2626" },
  { key: "energySector", name: "Energy Sector Emissions", color: "#EA580C" },
  { key: "nonEnergyGhg", name: "Non-Energy Emissions", color: "#64748B" }
];

const TestChartPage = ({ onNavigate }) => {
  const [angle, setAngle] = useState(35);
  const [animKey, setAnimKey] = useState(0);

  const handleReplay = () => {
    setAnimKey((prev) => prev + 1);
  };

  const handleGoHome = () => {
    if (onNavigate) {
      onNavigate("/");
    } else {
      window.location.href = "/";
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800">
      {/* Top Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-200 bg-white/95 px-6 py-3.5 shadow-xs backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleGoHome}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            ← Back to Calculator
          </button>
          <div className="h-5 w-px bg-slate-200" />
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-xs">
              <BoltIcon />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-slate-900 md:text-base">
                  3D Animated Charts Showcase
                </h1>
                <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                  /test-chart
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-500">
                True Isometric 3D Visualization with Extruded Facets, Lighting & Hover Interactions
              </p>
            </div>
          </div>
        </div>

        {/* 3D Controls */}
        <div className="flex items-center gap-3">
          {/* Angle Switcher */}
          <div className="hidden sm:flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
            <span className="px-2 text-[11px] font-semibold text-slate-500">Z-Angle:</span>
            {[
              { val: 22, label: "22° Subtle" },
              { val: 35, label: "35° Balanced" },
              { val: 45, label: "45° Isometric" }
            ].map((opt) => (
              <button
                key={opt.val}
                type="button"
                onClick={() => setAngle(opt.val)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-all ${
                  angle === opt.val
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-200/60"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Replay Animation Button */}
          <button
            type="button"
            onClick={handleReplay}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition-all hover:scale-[1.02]"
          >
            <span>↻</span> Replay Animation
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-teal-50/60 to-white p-6 shadow-sm">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2">
                <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold tracking-wider uppercase text-emerald-800">
                  Interactive 3D Engine
                </span>
              </div>
              <h2 className="mt-1.5 text-xl font-extrabold text-slate-900 sm:text-2xl">
                Modern 3D Animated Charts (Clean & Non-Clingy)
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Featuring genuine isometric axonometric 3D projection: illuminated top caps, shaded side walls, 
                and ground shadow perspective. As requested, <strong>Renewable & Clean Energy is lush vibrant green</strong>, 
                <strong> Solar is radiant gold</strong>, and all categories feature smooth interactive hover elevation and auto-dimming.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-end">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-100/80 px-3 py-1.5 text-xs font-bold text-emerald-900">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                Clean Energy = Lush Green
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-100/80 px-3 py-1.5 text-xs font-bold text-amber-900">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                Solar = Radiant Gold
              </span>
            </div>
          </div>
        </div>

        {/* Section 1: Total Supply (Vibrant Green) & Total Demand (Full Width 3D Columns) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Chart 1: Total Supply in Green */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Total Primary Energy Supply (3D Column)
                </h3>
                <p className="text-xs text-slate-500">
                  Lush Green Energy 3D Column with top lighting & depth shadows
                </p>
              </div>
              <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                TWh / year
              </span>
            </div>
            <div className="mt-4">
              <ThreeDColumnChart
                key={`supply-${animKey}-${angle}`}
                data={DUMMY_TOTAL_SUPPLY}
                name="Total Primary Supply"
                color={colors.clean}
                unit="TWh"
                angle={angle}
                height={330}
              />
            </div>
          </div>

          {/* Chart 2: Total Demand in Orange */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Total Energy Demand (3D Column)
                </h3>
                <p className="text-xs text-slate-500">
                  Projected demand trajectory till 2050 with smooth extrusion
                </p>
              </div>
              <span className="rounded-md bg-orange-50 px-2.5 py-1 text-xs font-bold text-orange-700">
                TWh / year
              </span>
            </div>
            <div className="mt-4">
              <ThreeDColumnChart
                key={`demand-${animKey}-${angle}`}
                data={DUMMY_TOTAL_DEMAND}
                name="Total Energy Demand"
                color={colors.orange}
                unit="TWh"
                angle={angle}
                height={330}
              />
            </div>
          </div>
        </div>

        {/* Section 2: 3D Stacked Columns */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Chart 3: Electricity Demand by Sector (3D Stacked Columns) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Electricity Demand by Sector (3D Stacked Columns)
                </h3>
                <p className="text-xs text-slate-500">
                  Multi-tier 3D stacked blocks. Hover any category to focus.
                </p>
              </div>
              <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                TWh / year
              </span>
            </div>
            <div className="mt-4">
              <ThreeDStackedBarChart
                key={`elec-${animKey}-${angle}`}
                series={DUMMY_ELECTRICITY}
                colorMap={electricityColors}
                years={YEARS}
                unit="TWh"
                angle={angle}
                height={350}
                showTotal={true}
              />
            </div>
          </div>

          {/* Chart 4: Renewable & Clean Energy Supply (3D Stacked Columns) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Renewable & Clean Energy Supply (3D Stacked Columns)
                </h3>
                <p className="text-xs text-slate-500">
                  Solar (Gold), Wind (Teal), Hydro (Blue), Nuclear (Violet)
                </p>
              </div>
              <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                TWh / year
              </span>
            </div>
            <div className="mt-4">
              <ThreeDStackedBarChart
                key={`clean-${animKey}-${angle}`}
                series={DUMMY_CLEAN}
                colorMap={cleanColors}
                years={YEARS}
                unit="TWh"
                angle={angle}
                height={350}
                showTotal={true}
              />
            </div>
          </div>
        </div>

        {/* Section 3: 3D Stacked Area / Ribbon Charts */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Chart 5: Energy Demand by Sector (3D Area Ribbons) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Energy Demand by Sector (3D Layered Ribbons)
                </h3>
                <p className="text-xs text-slate-500">
                  Continuous 3D extruded ribbon surfaces with floor grid
                </p>
              </div>
              <span className="rounded-md bg-purple-50 px-2.5 py-1 text-xs font-bold text-purple-700">
                TWh / year
              </span>
            </div>
            <div className="mt-4">
              <ThreeDStackedAreaChart
                key={`demand-area-${animKey}-${angle}`}
                series={DUMMY_DEMAND_SECTORS}
                colorMap={demandColors}
                years={YEARS}
                unit="TWh"
                angle={angle}
                height={350}
              />
            </div>
          </div>

          {/* Chart 6: Primary Energy Supply by Source (3D Area Ribbons) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Primary Energy Supply by Fuel (3D Layered Ribbons)
                </h3>
                <p className="text-xs text-slate-500">
                  Highlighting rapid green energy expansion to 2050
                </p>
              </div>
              <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                TWh / year
              </span>
            </div>
            <div className="mt-4">
              <ThreeDStackedAreaChart
                key={`supply-area-${animKey}-${angle}`}
                series={DUMMY_SUPPLY_SOURCES}
                colorMap={supplyColors}
                years={YEARS}
                unit="TWh"
                angle={angle}
                height={350}
              />
            </div>
          </div>
        </div>

        {/* Section 4: 3D Line Chart (Emissions Trajectory) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Greenhouse Gas (GHG) Emissions Trajectory (3D Extruded Ribbons)
              </h3>
              <p className="text-xs text-slate-500">
                Projected emissions reduction path with floor projection shadows & 3D data spheres
              </p>
            </div>
            <span className="rounded-md bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700">
              MtCO2e / year
            </span>
          </div>
          <div className="mt-4">
            <ThreeDLineChart
              key={`emissions-line-${animKey}-${angle}`}
              rows={DUMMY_EMISSIONS_ROWS}
              lines={DUMMY_EMISSIONS_LINES}
              years={YEARS}
              unit="MtCO2e"
              angle={angle}
              height={330}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default TestChartPage;
