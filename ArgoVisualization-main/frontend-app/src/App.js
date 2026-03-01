import React, { useState } from "react";
import OceanDashboard from "./OceanDashboard";
import TimeSeriesGraph from "./TimeSeriesGraph";

function App() {
  const [mode, setMode] = useState("");

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-700 via-blue-900 to-teal-600 text-white flex flex-col items-center py-10">
      <h1 className="text-4xl font-bold mb-8 text-center">🌊 ARGO Ocean Data Dashboard</h1>

      <div className="mb-8">
        <button
          onClick={() => setMode("Dashboard")}
          className="bg-gradient-to-r from-blue-500 to-teal-400 hover:from-teal-400 hover:to-blue-500 transition-colors px-6 py-3 rounded-xl shadow-lg font-semibold text-lg"
        >
          🌊 Dashboard Oceans
        </button>
      </div>

      {mode === "Dashboard" && <OceanDashboard />}
    </div>
  );
}

export default App;
