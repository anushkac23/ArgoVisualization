from fastapi import FastAPI, Query, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import tempfile
import xarray as xr

app = FastAPI()

# Allow frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/upload")
async def upload_file(file: UploadFile = File(...), depth_index: int = Query(0, description="Depth index to extract")):
    """
    Upload .nc file and return:
    - pressure, temperature, salinity arrays
    - latitude, longitude
    - time array
    - depth-specific time series (temperature & salinity) with proper labels
    """
    try:
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=".nc") as tmp:
            tmp.write(await file.read())
            tmp_path = tmp.name

        # Open dataset with xarray
        ds = xr.open_dataset(tmp_path)
        print("Variables in dataset:", list(ds.variables.keys()))

        # Helper function to prefer adjusted variable if available
        def get_var(preferred, fallback):
            if preferred in ds.variables:
                return ds[preferred]
            elif fallback in ds.variables:
                return ds[fallback]
            return None

        pressure = get_var("pres_adjusted", "pres")
        temperature = get_var("temp_adjusted", "temp")
        salinity = get_var("psal_adjusted", "psal")
        latitude = get_var("latitude", "LATITUDE")
        longitude = get_var("longitude", "LONGITUDE")
        time = get_var("juld", "JULD")
        depth = get_var("depth", "DEPTH")

        # Convert to lists
        out = {
            "pressure": pressure.values.tolist() if pressure is not None else [],
            "temperature": temperature.values.tolist() if temperature is not None else [],
            "salinity": salinity.values.tolist() if salinity is not None else [],
            "latitude": latitude.values.tolist() if latitude is not None else [],
            "longitude": longitude.values.tolist() if longitude is not None else [],
            "time": time.values.astype(str).tolist() if time is not None else [],
        }

        # Depth-specific time series
        if temperature is not None and salinity is not None and time is not None:
            try:
                # Ensure depth_index is within range
                if depth_index < 0 or (depth is not None and depth_index >= len(depth)):
                    depth_index = 0

                temp_series = temperature.isel(depth=depth_index).values.tolist()
                sal_series = salinity.isel(depth=depth_index).values.tolist()
                time_series = time.values.astype(str).tolist()
                depth_value = float(depth.values[depth_index]) if depth is not None else depth_index

                out["time_series"] = {
                    "time": time_series,
                    "temperature": temp_series,
                    "salinity": sal_series,
                    "depth": depth_value
                }
            except Exception as e:
                out["time_series_error"] = f"Failed to extract time series: {e}"

        return out

    except Exception as e:
        print("Upload error:", e)
        return {"error": str(e)}
