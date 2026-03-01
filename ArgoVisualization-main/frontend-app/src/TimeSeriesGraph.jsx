import React, { useEffect, useState } from "react";
import Plot from "react-plotly.js";

export default function TimeSeriesGraph() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch("http://localhost:8000/time-series")
      .then(res => res.json())
      .then(setData);
  }, []);

  if (!data) return <p>Loading...</p>;

  return (
    <Plot
      data={[
        {
          x: data.time,
          y: data.temperature,
          type: "scatter",
          mode: "lines+markers",
          name: "Temperature",
        },
        {
          x: data.time,
          y: data.salinity,
          type: "scatter",
          mode: "lines+markers",
          name: "Salinity",
        }
      ]}
      layout={{
        title: `Time Series at Depth = ${data.depth}m`,
        xaxis: { title: "Time" },
        yaxis: { title: "Value" }
      }}
    />
  );
}
