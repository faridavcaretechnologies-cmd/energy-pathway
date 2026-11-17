import { useState, useEffect } from "react";
import HomePage from "./pages/HomePage";
import TestChartPage from "./pages/TestChartPage";

const App = () => {
  const getNormalizedPath = () => {
    const path = window.location.pathname.toLowerCase();
    return path;
  };

  const [route, setRoute] = useState(getNormalizedPath());

  useEffect(() => {
    const handlePopState = () => {
      setRoute(getNormalizedPath());
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = (path) => {
    window.history.pushState({}, "", path);
    setRoute(path.toLowerCase());
  };

  if (route.includes("test-chart")) {
    return <TestChartPage onNavigate={navigate} />;
  }

  return <HomePage onNavigate={navigate} />;
};

export default App;
