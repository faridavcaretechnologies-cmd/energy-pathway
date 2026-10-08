import { useEffect, useMemo, useRef, useState } from "react";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";
import DemandTab from "../components/tabs/DemandTab";
import SupplyTab from "../components/tabs/SupplyTab";
import EmissionsTab from "../components/tabs/EmissionsTab";
import { allLevers, levelsFor } from "../data/levers";
import { matchScenario, runModel } from "../data/model";

// In dev, src/setupProxy.js forwards this to http://82.112.234.108:3005
const API_URL = "/api/dashboard/calculate";
// ---- Backend settings (from the API developer) ----
// Valid gdpScenarioId values: 2, 3, 4. 2 = high growth (matches the sample response).
// CHECK WITH DEVELOPER: medium growth is assumed to be 3.
const GDP_SCENARIO_ID = { medium: 3, high: 2 };
// Valid presets: least, bau, aggressive, heroic. Frontend scenario keys -> backend names.
const PRESET_NAME = { s1: "least", bau: "bau", s3: "aggressive", s4: "heroic" };
const DATA_VERSION_ID = 1;
const DEBOUNCE_MS = 300;
const TIMEOUT_MS = 20000;
const BAU_LEVELS = levelsFor("bau");

const isDesktop = () => typeof window !== "undefined" && window.innerWidth >= 1024;

// Request body the backend expects. Lever 57 is rejected by the API, so it is not sent.
// preset = starting point; selections override it. A custom mix starts from "bau" with all levers sent.
const buildBody = (levels, gdpCase) => {
  const selections = { ...levels };
  delete selections[57];
  return {
    preset: PRESET_NAME[matchScenario(levels)] || "bau",
    gdpScenarioId: GDP_SCENARIO_ID[gdpCase],
    dataVersionId: DATA_VERSION_ID,
    selections
  };
};

// Put the API's yearly rows into the shape the charts use. Fields the API doesn't send stay local.
const applyApi = (local, api) => {
  const rows = api && api.series;
  if (!rows || rows.length !== local.demandTotal.length) return local;
  const col = (fn) => rows.map(fn);
  const supply = {
    coal: col((r) => r.supply.Coal),
    oil: col((r) => r.supply.Oil),
    gas: col((r) => r.supply.Gas),
    bio: col((r) => r.supply.Bioenergy),
    clean: col((r) => r.supply.Clean)
  };
  const supplyTotal = rows.map((_, i) => supply.coal[i] + supply.oil[i] + supply.gas[i] + supply.bio[i] + supply.clean[i]);
  const emissions = col((r) => r.emissionsMtCO2e);
  return {
    ...local,
    demand: Object.fromEntries(Object.keys(rows[0].demand).map((k) => [k, col((r) => r.demand[k])])),
    demandTotal: col((r) => r.demandTotal),
    electricity: {
      Industry: col((r) => r.electricity.Industry),
      Residential: col((r) => r.electricity.Residential),
      Commercial: col((r) => r.electricity.Commercial),
      Agriculture: col((r) => r.electricity.Agriculture),
      Others: col((r) => (r.electricity.Transport || 0) + (r.electricity.Cooking || 0) + (r.electricity.Telecom || 0))
    },
    electricityTotal: col((r) => r.electricityTotal),
    supply,
    supplyTotal,
    emissions,
    emissionsPerPerson: rows.map((r, i) => emissions[i] / (r.population / 1e6)),
    cleanShare: supply.clean.map((v, i) => (v / supplyTotal[i]) * 100),
    coalShare: supply.coal.map((v, i) => (v / supplyTotal[i]) * 100)
  };
};

const callApi = async (levels, gdpCase, signal) => {
  const body = buildBody(levels, gdpCase);
  console.log("[API] request", body);
  const res = await fetch(API_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`${res.status} ${data && data.error ? data.error : res.statusText}`);
  console.log("[API] response", data);
  return data;
};

const statusStyles = {
  loading: { dot: "#F59E0B", bg: "#FFFBEB", border: "#FDE68A" },
  ok: { dot: "#16A34A", bg: "#F0FDF4", border: "#BBF7D0" },
  error: { dot: "#DC2626", bg: "#FEF2F2", border: "#FECACA" }
};

const ApiStatus = ({ status, error }) => {
  const style = statusStyles[status];
  const text = status === "loading" ? "Loading data from API…" : status === "ok" ? "Showing data from API" : `API error: ${error}. Showing local estimate instead.`;
  return (
    <div className="mb-[12px] flex items-center gap-[8px] rounded-[8px] border px-[12px] py-[8px] text-[13px] text-[#0F1B24]" style={{ background: style.bg, borderColor: style.border }} role="status">
      <span className={`h-[8px] w-[8px] shrink-0 rounded-full ${status === "loading" ? "animate-pulse" : ""}`} style={{ background: style.dot }} />
      {text}
    </div>
  );
};

const HomePage = () => {
  const [activeTab, setActiveTab] = useState("demand");
  const [sidebarOpen, setSidebarOpen] = useState(isDesktop);
  const [levels, setLevels] = useState(() => levelsFor("bau"));
  const [gdpCase, setGdpCase] = useState("high");
  const [apiData, setApiData] = useState(null);
  const [apiBau, setApiBau] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const bauCache = useRef({}); // BAU result per GDP case, fetched once

  // Call the API on every lever / GDP / scenario change.
  // Waits 300 ms so several quick clicks send one request; cancels older requests.
  useEffect(() => {
    const controller = new AbortController();
    let timedOut = false;
    setStatus("loading");
    const timeout = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, DEBOUNCE_MS + TIMEOUT_MS);
    const timer = setTimeout(async () => {
      try {
        const isBau = matchScenario(levels) === "bau";
        const cachedBau = bauCache.current[gdpCase];
        const [current, bau] = await Promise.all([
          callApi(levels, gdpCase, controller.signal),
          isBau || cachedBau ? null : callApi(BAU_LEVELS, gdpCase, controller.signal)
        ]);
        const bauData = isBau ? current : cachedBau || bau;
        bauCache.current[gdpCase] = bauData;
        setApiData(current);
        setApiBau(bauData);
        setStatus("ok");
        setError("");
      } catch (err) {
        if (err.name === "AbortError" && !timedOut) return; // replaced by a newer request
        const message = timedOut ? `no response after ${TIMEOUT_MS / 1000}s` : err.message;
        console.error("[API] failed, showing local numbers:", message);
        setApiData(null);
        setApiBau(null);
        setStatus("error");
        setError(message);
      } finally {
        clearTimeout(timeout);
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      clearTimeout(timeout);
      controller.abort();
    };
  }, [levels, gdpCase]);

  const result = useMemo(() => applyApi(runModel(levels, gdpCase), apiData), [levels, gdpCase, apiData]);
  const bau = useMemo(() => applyApi(runModel(BAU_LEVELS, gdpCase), apiBau), [gdpCase, apiBau]);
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
      <main className={`main_content ${sidebarOpen ? "lg:pl-[360px]" : ""}`}>
        <ApiStatus status={status} error={error} />
        <div className={`transition-opacity ${status === "loading" ? "opacity-60" : ""}`}>
          {activeTab === "demand" && <DemandTab result={result} levels={levels} />}
          {activeTab === "supply" && <SupplyTab result={result} levels={levels} />}
          {activeTab === "emissions" && <EmissionsTab result={result} bau={bau} levels={levels} gdpCase={gdpCase} scenarioKey={scenarioKey} />}
        </div>
      </main>
    </div>
  );
};
export default HomePage;