import xarray as xr

def extract_time_series(nc_path, depth_index=0):
    """
    Extracts time series of temperature and salinity at a fixed depth
    """
    ds = xr.open_dataset(nc_path)

    # variables (your file may use 'temp' or 'temperature')
    time = ds["time"].values
    temperature = ds["temperature"].isel(depth=depth_index).values
    salinity = ds["salinity"].isel(depth=depth_index).values

    return {
        "time": time.astype(str).tolist(),   # convert numpy datetime to string
        "temperature": temperature.tolist(),
        "salinity": salinity.tolist(),
        "depth": float(ds["depth"].values[depth_index])
    }
