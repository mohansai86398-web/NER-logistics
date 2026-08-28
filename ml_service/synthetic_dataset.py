"""
NER Smart Logistics Platform - Synthetic/Demo Dataset Generator
Generates realistic, physically-grounded synthetic training and evaluation datasets
for the North Eastern Region of India (Assam, Meghalaya, Sikkim, Manipur, Mizoram, Nagaland, Arunachal Pradesh, Tripura).

Targets:
1. Landslide Risk (%) & Category (LOW, MODERATE, HIGH, SEVERE)
2. Flood Disruption Risk (%) & Category (LOW, MODERATE, HIGH, SEVERE)
3. Road Disruption Probability (%) & Category (OPEN, DELAY_LIKELY, CRITICAL_HAZARD, BLOCKED)
4. Expected Delivery Delay (minutes) & Category (ON_TIME, MINOR, MODERATE, SEVERE)

DISCLAIMER: DEMO/SIMULATED DATASET FOR PROTOTYPE ML VALIDATION.
"""

import os
import json
import csv
import math
import random

NE_CORRIDORS = [
    {"code": "NH-27", "name": "Guwahati - Nagaon - Jorhat - Dibrugarh", "state": "Assam", "terrain": "River Valley Basin", "base_slope": 12, "base_elev": 105, "base_flood": 65},
    {"code": "NH-10", "name": "Siliguri - Sevoke - Teesta - Gangtok", "state": "Sikkim", "terrain": "Mountainous Hills", "base_slope": 48, "base_elev": 1450, "base_flood": 20},
    {"code": "NH-29", "name": "Dimapur - Kohima - Maram", "state": "Nagaland", "terrain": "Mountainous Hills", "base_slope": 38, "base_elev": 1220, "base_flood": 25},
    {"code": "NH-102", "name": "Imphal - Thoubal - Pallel - Moreh Border", "state": "Manipur", "terrain": "Mountainous Hills", "base_slope": 32, "base_elev": 890, "base_flood": 40},
    {"code": "NH-06", "name": "Guwahati - Shillong - Jowai - Silchar", "state": "Meghalaya", "terrain": "Plateau Pass", "base_slope": 36, "base_elev": 1520, "base_flood": 45},
    {"code": "NH-54", "name": "Silchar - Kolasib - Aizawl", "state": "Mizoram", "terrain": "Mountainous Hills", "base_slope": 44, "base_elev": 1130, "base_flood": 30},
    {"code": "NH-13", "name": "Pasighat - Along - Daporijo - Ziro", "state": "Arunachal Pradesh", "terrain": "Mountainous Hills", "base_slope": 52, "base_elev": 1680, "base_flood": 35},
    {"code": "NH-08", "name": "Agartala - Udaipur - Sabroom", "state": "Tripura", "terrain": "River Valley Basin", "base_slope": 14, "base_elev": 60, "base_flood": 55},
    {"code": "NH-37", "name": "Kaziranga Southern Bypass Corridor", "state": "Assam", "terrain": "River Valley Basin", "base_slope": 8, "base_elev": 75, "base_flood": 80},
    {"code": "NH-208", "name": "Kumarghat - Kailashahar - Dharmanagar", "state": "Tripura", "terrain": "River Valley Basin", "base_slope": 18, "base_elev": 95, "base_flood": 50},
    {"code": "NH-715", "name": "Tezpur - Jamugurihat - Biswanath Chariali", "state": "Assam", "terrain": "River Valley Basin", "base_slope": 10, "base_elev": 85, "base_flood": 70},
    {"code": "NH-115", "name": "Dumka - Sadiya - Roing Brahmaputra Valley", "state": "Arunachal Pradesh", "terrain": "Mountainous Hills", "base_slope": 40, "base_elev": 550, "base_flood": 60}
]

def clamp(val, low=0.0, high=100.0):
    return max(low, min(high, val))

def generate_sample(sample_id, corridor_info=None):
    if corridor_info is None:
        corridor = random.choice(NE_CORRIDORS)
    else:
        corridor = corridor_info

    # 1. Environmental & Geological Features
    # Heavy rainfall typical in NER (0 to 320mm/24h)
    monsoon_intensity = random.random()
    if monsoon_intensity > 0.75:
        # Extreme monsoon / cloudburst condition
        rainfall_24h_mm = round(random.uniform(140.0, 310.0), 1)
    elif monsoon_intensity > 0.4:
        # Moderate to heavy monsoon
        rainfall_24h_mm = round(random.uniform(45.0, 140.0), 1)
    else:
        # Normal to light showers
        rainfall_24h_mm = round(random.uniform(0.0, 45.0), 1)

    # Soil moisture saturation (0.0 to 1.0)
    base_soil_sat = min(1.0, (rainfall_24h_mm / 220.0) * 0.75 + random.uniform(0.15, 0.45))
    soil_saturation_idx = round(base_soil_sat, 3)

    # Slope angle in degrees (5 to 65 deg)
    slope_angle_deg = round(clamp(corridor["base_slope"] + random.gauss(0, 5), 5.0, 65.0), 1)

    # River water level above danger threshold in meters (0 to 8m)
    if corridor["terrain"] == "River Valley Basin":
        river_level_m = round(clamp((rainfall_24h_mm / 50.0) * 1.2 + random.uniform(0.5, 3.0), 0.5, 9.5), 2)
    else:
        river_level_m = round(clamp((rainfall_24h_mm / 100.0) * 0.8 + random.uniform(0.2, 1.8), 0.2, 5.0), 2)

    # Historical landslide frequency count (0 to 12 events per decade)
    hist_landslide_freq = int(clamp(round(corridor["base_slope"] / 6.0 + random.uniform(-1, 3)), 0, 12))

    # Road elevation in meters
    road_elevation_m = int(clamp(corridor["base_elev"] + random.gauss(0, 100), 40, 3100))

    # Drainage capacity efficiency % (10 to 100%)
    drainage_capacity_pct = round(clamp(random.uniform(25.0, 95.0) - (soil_saturation_idx * 25.0), 10.0, 100.0), 1)

    # Roadbed degradation score % (0 = pristine, 100 = heavily broken)
    road_degradation_pct = round(clamp((rainfall_24h_mm * 0.15) + (hist_landslide_freq * 3.5) + random.uniform(5, 35), 0, 100), 1)

    # Current traffic volume (vehicles per hour)
    traffic_density_vph = int(clamp(random.gauss(450, 220), 40, 1800))

    # Road width in meters
    road_width_m = round(random.choice([5.5, 7.0, 7.5, 10.5, 12.0]), 1)

    # Seismic vibration index (0.0 to 4.5)
    seismic_index = round(clamp(random.expovariate(1.2), 0.0, 4.5), 2)

    # 2. Target 1: Landslide Risk Calculation (%)
    # Steep slope + high rainfall + high soil saturation + historical frequency + seismic triggers
    slope_factor = (slope_angle_deg / 55.0) * 35.0
    rain_factor = (rainfall_24h_mm / 250.0) * 30.0
    soil_factor = soil_saturation_idx * 20.0
    hist_factor = (hist_landslide_freq / 10.0) * 10.0
    seismic_factor = (seismic_index / 3.0) * 5.0

    landslide_risk_raw = slope_factor + rain_factor + soil_factor + hist_factor + seismic_factor
    # Non-linear amplification when slope > 40 AND soil > 0.8
    if slope_angle_deg > 38.0 and soil_saturation_idx > 0.75:
        landslide_risk_raw *= 1.25

    landslide_risk_pct = round(clamp(landslide_risk_raw + random.gauss(0, 2.5), 0.0, 100.0), 1)

    if landslide_risk_pct >= 75.0:
        landslide_category = "SEVERE"
    elif landslide_risk_pct >= 50.0:
        landslide_category = "HIGH"
    elif landslide_risk_pct >= 25.0:
        landslide_category = "MODERATE"
    else:
        landslide_category = "LOW"

    # 3. Target 2: Flood Disruption Risk Calculation (%)
    # Valley terrain + heavy rain + high river water level + poor drainage
    terrain_flood_mult = 1.6 if corridor["terrain"] == "River Valley Basin" else 0.6
    rain_flood_comp = (rainfall_24h_mm / 220.0) * 40.0
    river_flood_comp = (river_level_m / 7.0) * 35.0
    drainage_flood_comp = ((100.0 - drainage_capacity_pct) / 100.0) * 25.0

    flood_risk_raw = (rain_flood_comp + river_flood_comp + drainage_flood_comp) * terrain_flood_mult
    flood_risk_pct = round(clamp(flood_risk_raw + random.gauss(0, 2.0), 0.0, 100.0), 1)

    if flood_risk_pct >= 75.0:
        flood_category = "SEVERE"
    elif flood_risk_pct >= 50.0:
        flood_category = "HIGH"
    elif flood_risk_pct >= 25.0:
        flood_category = "MODERATE"
    else:
        flood_category = "LOW"

    # 4. Target 3: Road Disruption Probability (%)
    # Max hazard from landslide or flood + road condition penalty + traffic bottleneck
    max_hazard = max(landslide_risk_pct, flood_risk_pct)
    road_penalty = (road_degradation_pct / 100.0) * 20.0
    traffic_penalty = (traffic_density_vph / 1500.0) * 10.0

    disruption_prob_raw = (max_hazard * 0.75) + road_penalty + traffic_penalty
    if landslide_risk_pct > 80.0 or flood_risk_pct > 80.0:
        disruption_prob_raw = max(disruption_prob_raw, 88.0)

    road_disruption_prob_pct = round(clamp(disruption_prob_raw + random.gauss(0, 2.0), 0.0, 100.0), 1)

    if road_disruption_prob_pct >= 80.0:
        disruption_category = "BLOCKED"
    elif road_disruption_prob_pct >= 55.0:
        disruption_category = "CRITICAL_HAZARD"
    elif road_disruption_prob_pct >= 30.0:
        disruption_category = "DELAY_LIKELY"
    else:
        disruption_category = "OPEN"

    # 5. Target 4: Expected Delivery Delay (minutes)
    # Baseline delay for clear corridor: 0 - 15 mins
    # High disruption can introduce 60 to 480+ mins (hours of detour or clearance)
    if disruption_category == "BLOCKED":
        expected_delay_mins = int(clamp(240 + (disruption_prob_raw * 3.5) + random.gauss(30, 20), 180, 720))
        delay_category = "SEVERE"
    elif disruption_category == "CRITICAL_HAZARD":
        expected_delay_mins = int(clamp(110 + (disruption_prob_raw * 1.8) + random.gauss(15, 10), 90, 240))
        delay_category = "MODERATE"
    elif disruption_category == "DELAY_LIKELY":
        expected_delay_mins = int(clamp(30 + (disruption_prob_raw * 0.9) + random.gauss(10, 5), 25, 90))
        delay_category = "MINOR"
    else:
        expected_delay_mins = int(clamp(random.uniform(0, 20), 0, 25))
        delay_category = "ON_TIME"

    # Prediction Confidence (82% to 98% based on sensor completeness & consistency)
    sensor_variance = abs(rainfall_24h_mm - (soil_saturation_idx * 200)) / 200.0
    confidence_score = round(clamp(96.5 - (sensor_variance * 8.0) + random.gauss(0, 1.2), 84.0, 99.2), 1)

    # Feature Importance Attribution
    factors = []
    if rainfall_24h_mm > 70.0:
        factors.append({"factor": "24h Rainfall Accumulation", "value": f"{rainfall_24h_mm} mm", "impact": "High", "weight": round(35 + (rainfall_24h_mm/10), 1)})
    if slope_angle_deg > 35.0:
        factors.append({"factor": "Steep Hillside Incline", "value": f"{slope_angle_deg}°", "impact": "High", "weight": round(25 + (slope_angle_deg/3), 1)})
    if soil_saturation_idx > 0.65:
        factors.append({"factor": "Critical Soil Moisture Saturation", "value": f"{int(soil_saturation_idx*100)}%", "impact": "Critical", "weight": round(20 + (soil_saturation_idx*20), 1)})
    if river_level_m > 3.5:
        factors.append({"factor": "Basin River Surge", "value": f"+{river_level_m}m", "impact": "High", "weight": round(18 + (river_level_m*5), 1)})
    if hist_landslide_freq >= 4:
        factors.append({"factor": "Historical Disruption Frequency", "value": f"{hist_landslide_freq} past events", "impact": "Moderate", "weight": 14.5})
    if road_degradation_pct > 50:
        factors.append({"factor": "Pavement Degradation", "value": f"{road_degradation_pct}%", "impact": "Moderate", "weight": 12.0})

    if not factors:
        factors.append({"factor": "Normal Weather & Stable Ground", "value": "Optimal", "impact": "Low", "weight": 8.0})

    factors.sort(key=lambda x: x["weight"], reverse=True)
    primary_factor = factors[0]["factor"]

    # Recommended Action Engine
    if disruption_category == "BLOCKED" or landslide_category == "SEVERE":
        recommended_action = f"REROUTE MANDATORY: Dispatch emergency bypass via alternative corridor. Notify BRO & SDRF quick-response clearance teams."
    elif disruption_category == "CRITICAL_HAZARD" or flood_category == "SEVERE":
        recommended_action = f"ESCORT REQUIRED: Priority supplies (Oxygen/Medicine) require police convoy escort. Restrict heavy 12-wheel cargo."
    elif disruption_category == "DELAY_LIKELY" or landslide_category == "HIGH":
        recommended_action = f"SPEED RESTRICTION: Limit convoy speed to 30 km/h. Maintain 2-way satellite radio check-in every 30 minutes."
    else:
        recommended_action = f"CONTINUE NOMINAL: Route is clear. Standard GPS telematics tracking in effect."

    return {
        "sample_id": f"NER-SYN-{sample_id:05d}",
        "corridor_code": corridor["code"],
        "corridor_name": corridor["name"],
        "state": corridor["state"],
        "terrain_type": corridor["terrain"],
        "rainfall_24h_mm": rainfall_24h_mm,
        "soil_saturation_idx": soil_saturation_idx,
        "slope_angle_deg": slope_angle_deg,
        "river_level_m": river_level_m,
        "hist_landslide_freq": hist_landslide_freq,
        "road_elevation_m": road_elevation_m,
        "drainage_capacity_pct": drainage_capacity_pct,
        "road_degradation_pct": road_degradation_pct,
        "traffic_density_vph": traffic_density_vph,
        "road_width_m": road_width_m,
        "seismic_index": seismic_index,
        # Targets
        "landslide_risk_pct": landslide_risk_pct,
        "landslide_category": landslide_category,
        "flood_risk_pct": flood_risk_pct,
        "flood_category": flood_category,
        "road_disruption_prob_pct": road_disruption_prob_pct,
        "disruption_category": disruption_category,
        "expected_delay_mins": expected_delay_mins,
        "delay_category": delay_category,
        "confidence_score": confidence_score,
        "primary_contributing_factor": primary_factor,
        "contributing_factors": factors[:4],
        "recommended_action": recommended_action,
        "is_demo_data": True
    }

def generate_synthetic_dataset(num_samples=1500, output_dir="ml_service/data"):
    os.makedirs(output_dir, exist_ok=True)
    random.seed(42)  # reproducible seed

    samples = []
    for i in range(1, num_samples + 1):
        samples.append(generate_sample(i))

    csv_path = os.path.join(output_dir, "ner_synthetic_disruption_dataset.csv")
    json_path = os.path.join(output_dir, "ner_synthetic_disruption_dataset.json")

    # Write CSV
    if samples:
        fieldnames = list(samples[0].keys())
        # simplify list field for csv
        with open(csv_path, mode="w", newline="", encoding="utf-8") as f:
            writer = csv.writer(f)
            writer.writerow([k for k in fieldnames if k != "contributing_factors"])
            for s in samples:
                row = [s[k] for k in fieldnames if k != "contributing_factors"]
                writer.writerow(row)

    # Write JSON
    with open(json_path, mode="w", encoding="utf-8") as f:
        json.dump({
            "metadata": {
                "dataset_name": "NER Highway Disruption & Risk Synthetic Dataset",
                "version": "1.4.0",
                "sample_count": len(samples),
                "is_demo_data": True,
                "region": "North Eastern Region, India",
                "features": [
                    "rainfall_24h_mm", "soil_saturation_idx", "slope_angle_deg",
                    "river_level_m", "hist_landslide_freq", "road_elevation_m",
                    "drainage_capacity_pct", "road_degradation_pct", "traffic_density_vph",
                    "road_width_m", "seismic_index"
                ],
                "targets": [
                    "landslide_risk_pct", "flood_risk_pct",
                    "road_disruption_prob_pct", "expected_delay_mins"
                ]
            },
            "samples": samples
        }, f, indent=2)

    print(f"Successfully generated {len(samples)} synthetic NER ML records at {output_dir}")
    return samples

if __name__ == "__main__":
    generate_synthetic_dataset()
