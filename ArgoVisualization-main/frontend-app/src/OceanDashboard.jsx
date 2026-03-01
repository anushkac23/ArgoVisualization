import React, { useState } from "react";
import Plot from "react-plotly.js";

export default function OceanDashboard() {
  const [data, setData] = useState(null);
  const [selectedGraph, setSelectedGraph] = useState("");
  const [summary, setSummary] = useState("");
  const [alerts, setAlerts] = useState([]);

  // Upload NetCDF file
  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("http://127.0.0.1:8000/upload?depth_index=0", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();

      setData({
        pressure: json.pressure || [],
        temperature: json.temperature || [],
        salinity: json.salinity || [],
      });
      setSelectedGraph("");
      setSummary("");
      setAlerts([]);
    } catch (error) {
      console.error("Upload error:", error);
    }
  };

  // Map graph buttons to internal graph type
  const mapGraphType = (graph) => {
    return graph === "3D Profile"
      ? "3D"
      : graph === "Temp vs Depth"
      ? "TempDepth"
      : graph === "Salinity vs Depth"
      ? "SalDepth"
      : graph === "Pressure vs Depth"
      ? "PressureDepth"
      : graph === "Temp vs Salinity"
      ? "TempSal"
      : graph === "Temp vs Pressure"
      ? "TempPress"
      : "SalPress";
  };

  // Generate AI summary
  const generateSummary = (data, graph) => {
    if (!data) return;

    const temp = data.temperature?.flat() || [];
    const sal = data.salinity?.flat() || [];
    const pres = data.pressure?.flat() || [];

    if (!temp.length && !sal.length && !pres.length) {
      setSummary("No valid data to summarize.");
      return;
    }

    let text = "";

    switch (graph) {
      case "3D":
        text += `3D profile: Temp ${temp[0]?.toFixed(1)}°C → ${temp[temp.length - 1]?.toFixed(1)}°C, `;
        text += `Salinity ${Math.min(...sal)?.toFixed(2)} → ${Math.max(...sal)?.toFixed(2)} PSU, `;
        text += `Pressure up to ${Math.max(...pres)} dbar.`;
        break;
      case "TempDepth":
        text += `Temperature drops from ${temp[0]?.toFixed(1)}°C at surface to ${temp[temp.length - 1]?.toFixed(1)}°C at bottom.`;
        break;
      case "SalDepth":
        text += `Salinity ranges from ${Math.min(...sal)?.toFixed(2)} to ${Math.max(...sal)?.toFixed(2)} PSU across depths.`;
        break;
      case "PressureDepth":
        text += `Pressure profile ranges from ${Math.min(...pres)} dbar at surface to ${Math.max(...pres)} dbar at bottom.`;
        break;
      case "TempSal":
        text += `Temperature vs Salinity: Temp ${temp[0]?.toFixed(1)}°C → ${temp[temp.length - 1]?.toFixed(1)}°C, Sal ${sal[0]?.toFixed(2)} → ${sal[sal.length - 1]?.toFixed(2)} PSU.`;
        break;
      case "TempPress":
        text += `Temperature decreases from ${temp[0]?.toFixed(1)}°C at surface to ${temp[temp.length - 1]?.toFixed(1)}°C at max pressure ${Math.max(...pres)} dbar.`;
        break;
      case "SalPress":
        text += `Salinity changes from ${sal[0]?.toFixed(2)} PSU at surface to ${sal[sal.length - 1]?.toFixed(2)} PSU at max pressure ${Math.max(...pres)} dbar.`;
        break;
      default:
        text = "General ocean data summary available.";
    }

    setSummary(text);
  };

  // Generate anomaly alerts
  const generateAlerts = (data, graph) => {
  if (!data) return;

  const temp = data.temperature?.flat() || [];
  const sal = data.salinity?.flat() || [];
  const pres = data.pressure?.flat() || [];

  const newAlerts = [];

  switch (graph) {
    case "TempDepth":
      temp.forEach((t, i) => {
        if (t > 30) newAlerts.push(`⚠ High temperature (~${t.toFixed(1)}°C) at depth ${i}`);
        if (t < 5) newAlerts.push(`⚠ Low temperature (~${t.toFixed(1)}°C) at depth ${i}`);
      });
      break;

    case "SalDepth":
      sal.forEach((s, i) => {
        if (s < 30) newAlerts.push(`⚠ Low salinity (~${s.toFixed(2)} PSU) at depth ${i}`);
        if (s > 37) newAlerts.push(`⚠ High salinity (~${s.toFixed(2)} PSU) at depth ${i}`);
      });
      break;

    case "PressureDepth":
      if (Math.max(...pres) > 1000) newAlerts.push(`⚠ Pressure unusually high (~${Math.max(...pres)} dbar)`);
      if (Math.min(...pres) < 5) newAlerts.push(`⚠ Pressure unusually low (~${Math.min(...pres)} dbar)`);
      break;

    case "TempSal":
      if (temp.some((t) => t > 30)) newAlerts.push("⚠ High temperature detected in Temp vs Salinity graph");
      if (sal.some((s) => s < 30)) newAlerts.push("⚠ Low salinity detected in Temp vs Salinity graph");
      break;

    case "TempPress":
      if (temp.some((t) => t > 30)) newAlerts.push("⚠ High temperature detected in Temp vs Pressure graph");
      if (pres.some((p) => p > 1000)) newAlerts.push("⚠ High pressure detected in Temp vs Pressure graph");
      break;

    case "SalPress":
      if (sal.some((s) => s < 30)) newAlerts.push("⚠ Low salinity detected in Salinity vs Pressure graph");
      if (pres.some((p) => p > 1000)) newAlerts.push("⚠ High pressure detected in Salinity vs Pressure graph");
      break;

    case "3D":
      if (temp.some((t) => t > 30)) newAlerts.push("⚠ High surface temperature detected");
      if (temp.some((t) => t < 5)) newAlerts.push("⚠ Very low temperature detected");
      if (sal.some((s) => s < 30)) newAlerts.push("⚠ Low salinity detected");
      if (sal.some((s) => s > 37)) newAlerts.push("⚠ High salinity detected");
      if (Math.max(...pres) > 1000) newAlerts.push("⚠ Pressure unusually high");
      break;

    default:
      break;
  }

  setAlerts(newAlerts);
};


  // Graph buttons
  const graphButtons = [
    "3D Profile",
    "Temp vs Depth",
    "Salinity vs Depth",
    "Pressure vs Depth",
    "Temp vs Salinity",
    "Temp vs Pressure",
    "Salinity vs Pressure",
  ];

  return (
    <div className="flex flex-col items-center w-full p-4">
      {/* File Upload */}
      <input
        type="file"
        accept=".nc"
        onChange={handleUpload}
        className="mb-6 p-3 rounded text-black w-full max-w-xs shadow-lg"
      />

      {/* Graph Buttons */}
      {data && (
        <div className="flex flex-wrap justify-center gap-6 mb-8">
          {graphButtons.map((graph) => (
            <button
              key={graph}
              onClick={() => {
                const graphType = mapGraphType(graph);
                setSelectedGraph(graphType);
                generateSummary(data, graphType);
                generateAlerts(data, graphType);
              }}
              className="bg-gradient-to-r from-blue-500 to-teal-400 hover:from-teal-400 hover:to-blue-500 transition-colors px-6 py-3 rounded-xl shadow-lg font-semibold text-lg"
            >
              {graph}
            </button>
          ))}
        </div>
      )}

      {/* Back Button */}
      {selectedGraph && (
        <button
          onClick={() => setSelectedGraph("")}
          className="mb-6 px-5 py-2 bg-gray-700 hover:bg-gray-600 rounded-full shadow-md transition-colors"
        >
          ← Back to Dashboard
        </button>
      )}

      {/* Graph + Alerts */}
      {selectedGraph && data && (
        <div className="flex justify-center w-full gap-6">
          {/* Graph */}
          <div className="bg-black bg-opacity-50 p-6 rounded-xl shadow-xl w-full max-w-3xl">
            {/* 3D Graph */}
            {selectedGraph === "3D" && (
              <Plot
                data={[
                  {
                    x: data.temperature.flat(),
                    y: data.salinity.flat(),
                    z: data.pressure.flat(),
                    type: "scatter3d",
                    mode: "markers+lines",
                    marker: {
                      size: 4,
                      color: data.temperature.flat(),
                      colorscale: "Viridis",
                      colorbar: { title: "Temp (°C)" },
                    },
                    line: { width: 2, color: "white" },
                    hovertemplate:
                      "Temp: %{x}°C<br>Sal: %{y} PSU<br>Pressure: %{z} dbar<extra></extra>",
                  },
                ]}
                layout={{
                  title: { text: "3D Ocean Profile", font: { size: 20, color: "white" } },
                  scene: {
                    xaxis: { title: { text: "Temperature (°C)", font: { color: "white", size: 14 } } },
                    yaxis: { title: { text: "Salinity (PSU)", font: { color: "white", size: 14 } } },
                    zaxis: { title: { text: "Pressure (dbar)", font: { color: "white", size: 14 } }, autorange: "reversed" },
                  },
                  paper_bgcolor: "rgba(0,0,0,0)",
                  plot_bgcolor: "rgba(0,0,0,0)",
                  font: { color: "white" },
                  height: 500,
                }}
                style={{ width: "100%" }}
              />
            )}

            {/* Temp vs Depth */}
            {selectedGraph === "TempDepth" && (
              <Plot
                data={[
                  {
                    x: data.temperature.flat(),
                    y: data.pressure.flat(),
                    type: "scatter",
                    mode: "lines+markers",
                    line: { color: "red", width: 3 },
                    marker: { size: 5 },
                    hovertemplate: "Temp: %{x}°C<br>Depth: %{y} dbar<extra></extra>",
                  },
                ]}
                layout={{
                  title: { text: "Temperature vs Depth", font: { size: 20, color: "white" } },
                  xaxis: { title: { text: "Temperature (°C)", font: { size: 14, color: "white" } } },
                  yaxis: { title: { text: "Depth (dbar)", font: { size: 14, color: "white" } }, autorange: "reversed" },
                  paper_bgcolor: "rgba(0,0,0,0)",
                  plot_bgcolor: "rgba(0,0,0,0)",
                  font: { color: "white" },
                  height: 400,
                }}
                style={{ width: "100%" }}
              />
            )}

            {/* Salinity vs Depth */}
            {selectedGraph === "SalDepth" && (
              <Plot
                data={[
                  {
                    x: data.salinity.flat(),
                    y: data.pressure.flat(),
                    type: "scatter",
                    mode: "lines+markers",
                    line: { color: "blue", width: 3 },
                    marker: { size: 5 },
                    hovertemplate: "Sal: %{x} PSU<br>Depth: %{y} dbar<extra></extra>",
                  },
                ]}
                layout={{
                  title: { text: "Salinity vs Depth", font: { size: 20, color: "white" } },
                  xaxis: { title: { text: "Salinity (PSU)", font: { size: 14, color: "white" } } },
                  yaxis: { title: { text: "Depth (dbar)", font: { size: 14, color: "white" } }, autorange: "reversed" },
                  paper_bgcolor: "rgba(0,0,0,0)",
                  plot_bgcolor: "rgba(0,0,0,0)",
                  font: { color: "white" },
                  height: 400,
                }}
                style={{ width: "100%" }}
              />
            )}

            {/* Pressure vs Depth */}
            {selectedGraph === "PressureDepth" && (
              <Plot
                data={[
                  {
                    x: data.pressure.flat(),
                    y: data.pressure.flat().map((_, i) => i),
                    type: "scatter",
                    mode: "lines+markers",
                    line: { color: "green", width: 3 },
                    marker: { size: 5 },
                    hovertemplate: "Pressure: %{x} dbar<br>Depth Index: %{y}<extra></extra>",
                  },
                ]}
                layout={{
                  title: { text: "Pressure vs Depth", font: { size: 20, color: "white" } },
                  xaxis: { title: { text: "Pressure (dbar)", font: { size: 14, color: "white" } } },
                  yaxis: { title: { text: "Depth Index", font: { size: 14, color: "white" } }, autorange: "reversed" },
                  paper_bgcolor: "rgba(0,0,0,0)",
                  plot_bgcolor: "rgba(0,0,0,0)",
                  font: { color: "white" },
                  height: 400,
                }}
                style={{ width: "100%" }}
              />
            )}

            {/* Temp vs Salinity */}
            {selectedGraph === "TempSal" && (
              <Plot
                data={[
                  {
                    x: data.temperature.flat(),
                    y: data.salinity.flat(),
                    type: "scatter",
                    mode: "lines+markers",
                    line: { color: "orange", width: 3 },
                    marker: { size: 5 },
                    hovertemplate: "Temp: %{x}°C<br>Salinity: %{y} PSU<extra></extra>",
                  },
                ]}
                layout={{
                  title: { text: "Temperature vs Salinity", font: { size: 20, color: "white" } },
                  xaxis: { title: { text: "Temperature (°C)", font: { size: 14, color: "white" } } },
                  yaxis: { title: { text: "Salinity (PSU)", font: { size: 14, color: "white" } } },
                  paper_bgcolor: "rgba(0,0,0,0)",
                  plot_bgcolor: "rgba(0,0,0,0)",
                  font: { color: "white" },
                  height: 400,
                }}
                style={{ width: "100%" }}
              />
            )}

            {/* Temp vs Pressure */}
            {selectedGraph === "TempPress" && (
              <Plot
                data={[
                  {
                    x: data.temperature.flat(),
                    y: data.pressure.flat(),
                    type: "scatter",
                    mode: "lines+markers",
                    line: { color: "pink", width: 3 },
                    marker: { size: 5 },
                    hovertemplate: "Temp: %{x}°C<br>Pressure: %{y} dbar<extra></extra>",
                  },
                ]}
                layout={{
                  title: { text: "Temperature vs Pressure", font: { size: 20, color: "white" } },
                  xaxis: { title: { text: "Temperature (°C)", font: { size: 14, color: "white" } } },
                  yaxis: { title: { text: "Pressure (dbar)", font: { size: 14, color: "white" } }, autorange: "reversed" },
                  paper_bgcolor: "rgba(0,0,0,0)",
                  plot_bgcolor: "rgba(0,0,0,0)",
                  font: { color: "white" },
                  height: 400,
                }}
                style={{ width: "100%" }}
              />
            )}

            {/* Salinity vs Pressure */}
            {selectedGraph === "SalPress" && (
              <Plot
                data={[
                  {
                    x: data.salinity.flat(),
                    y: data.pressure.flat(),
                    type: "scatter",
                    mode: "lines+markers",
                    line: { color: "purple", width: 3 },
                    marker: { size: 5 },
                    hovertemplate: "Sal: %{x} PSU<br>Pressure: %{y} dbar<extra></extra>",
                  },
                ]}
                layout={{
                  title: { text: "Salinity vs Pressure", font: { size: 20, color: "white" } },
                  xaxis: { title: { text: "Salinity (PSU)", font: { size: 14, color: "white" } } },
                  yaxis: { title: { text: "Pressure (dbar)", font: { size: 14, color: "white" } }, autorange: "reversed" },
                  paper_bgcolor: "rgba(0,0,0,0)",
                  plot_bgcolor: "rgba(0,0,0,0)",
                  font: { color: "white" },
                  height: 400,
                }}
                style={{ width: "100%" }}
              />
            )}

            {/* AI Summary */}
            {summary && (
              <div
                style={{
                  marginTop: "20px",
                  padding: "10px",
                  background: "#eef6ff",
                  borderRadius: "8px",
                  color: "black",
                }}
              >
                <h3>📝 AI Summary</h3>
                <p>{summary}</p>
              </div>
            )}
          </div>

          {/* Alerts */}
          <div
            className="bg-gray-900 bg-opacity-70 p-4 rounded-xl text-orange-400 w-64 shadow-lg"
            style={{ maxHeight: "400px", overflowY: "auto" }}
          >
            <h3 className="font-semibold text-lg mb-2">⚠ Alerts</h3>
            {alerts.length ? (
              <ul className="list-disc pl-5">
                {alerts.map((alert, i) => (
                  <li key={i}>{alert}</li>
                ))}
              </ul>
            ) : (
              <p>No anomalies detected.</p>
            )}
          </div>
        </div>
      )}

      {!selectedGraph && data && (
        <p className="mt-4 text-lg text-center">📊 Select a graph to display</p>
      )}
    </div>
  );
}
