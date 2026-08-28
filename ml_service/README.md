# NER Logistics ML Disruption & Risk Prediction Engine

Modular Machine Learning microservice for predictive logistics intelligence in the North Eastern Region of India (NER).

## 4 Target Predictions
1. **Landslide Risk (%) & Classification** (`LOW`, `MODERATE`, `HIGH`, `SEVERE`)
2. **Flood Disruption Risk (%) & Classification** (`LOW`, `MODERATE`, `HIGH`, `SEVERE`)
3. **Road Disruption Probability (%) & Operational State** (`OPEN`, `DELAY_LIKELY`, `CRITICAL_HAZARD`, `BLOCKED`)
4. **Expected Delivery Delay (minutes) & Delay Tier** (`ON_TIME`, `MINOR`, `MODERATE`, `SEVERE`)

## Features Evaluated
- `rainfall_24h_mm`: 24-hour rainfall accumulation (mm)
- `soil_saturation_idx`: Soil moisture saturation index (0.0 to 1.0)
- `slope_angle_deg`: Mountain incline angle (5° to 65°)
- `river_level_m`: River gauge surge above danger datum (m)
- `hist_landslide_freq`: Historical decadal incident frequency
- `road_elevation_m`: Elevation above sea level (m)
- `drainage_capacity_pct`: Highway drainage efficiency (%)
- `road_degradation_pct`: Pavement degradation index (%)
- `traffic_density_vph`: Vehicles per hour volume
- `road_width_m`: Usable roadway width (m)
- `seismic_index`: Micro-seismic vibration trigger index

## REST API Endpoints (FastAPI)
- `POST /predict/all` - Unified multi-target prediction with confidence, feature attributions, and tactical recommendations
- `POST /predict/landslide` - Specialized Landslide hazard prediction
- `POST /predict/flood` - Specialized Flood inundation prediction
- `POST /predict/road-disruption` - Road passage disruption probability
- `POST /predict/delay` - Expected transit delay in minutes
- `GET /model/metrics` - Model baseline metrics and evaluation report
- `GET /dataset/samples` - Synthetic/Demo dataset samples

## Disclaimer
All data is clearly flagged with `is_demo_data: true` and labeled **DEMO / SIMULATED** until live field IoT sensors and IMD radar feeds are connected.
