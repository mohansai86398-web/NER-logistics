"""
NER ML Prediction Service - FastAPI Microservice
Exposes REST endpoints for predicting:
1. Landslide Risk (%) & Category
2. Flood Disruption Risk (%) & Category
3. Road Disruption Probability (%) & Status
4. Expected Delivery Delay (minutes) & Tier
5. Contributing Factor Explainability
6. Action Recommendations

Includes fallback standalone HTTP server for flexible environments.
"""

import os
import json
import sys

# Ensure ml_service directory is in sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from models import NerBaselineMlEngine, FEATURE_NAMES
from synthetic_dataset import generate_synthetic_dataset, NE_CORRIDORS

engine = NerBaselineMlEngine()

# Pre-generate dataset if not present
dataset_cache = None
def get_cached_dataset():
    global dataset_cache
    if dataset_cache is None:
        data_path = os.path.join(os.path.dirname(__file__), "data", "ner_synthetic_disruption_dataset.json")
        if os.path.exists(data_path):
            with open(data_path, "r", encoding="utf-8") as f:
                dataset_cache = json.load(f).get("samples", [])
        else:
            dataset_cache = generate_synthetic_dataset(num_samples=1500)
    return dataset_cache

# --- FASTAPI / PYDANTIC IMPLEMENTATION ---
try:
    from fastapi import FastAPI, HTTPException, Body
    from fastapi.middleware.cors import CORSMiddleware
    from pydantic import BaseModel, Field
    from typing import Optional, List, Dict, Any

    class EnvironmentalTelemetryInput(BaseModel):
        rainfall_24h_mm: float = Field(default=85.0, description="24-hour accumulated rainfall in mm")
        soil_saturation_idx: float = Field(default=0.65, description="Soil saturation index (0.0 to 1.0)")
        slope_angle_deg: float = Field(default=35.0, description="Terrain slope angle in degrees")
        river_level_m: float = Field(default=2.5, description="River water level in meters above datum")
        hist_landslide_freq: float = Field(default=4.0, description="Historical landslide events per decade")
        road_elevation_m: float = Field(default=850.0, description="Road elevation above sea level in meters")
        drainage_capacity_pct: float = Field(default=60.0, description="Drainage capacity efficiency %")
        road_degradation_pct: float = Field(default=35.0, description="Pavement degradation index %")
        traffic_density_vph: float = Field(default=420.0, description="Traffic volume in vehicles/hour")
        road_width_m: float = Field(default=7.5, description="Road width in meters")
        seismic_index: float = Field(default=0.8, description="Seismic vibration index")
        terrain_type: Optional[str] = Field(default="Mountainous Hills", description="Terrain classification")
        corridor_code: Optional[str] = Field(default="NH-29", description="Highway corridor identifier")
        corridor_name: Optional[str] = Field(default="Dimapur - Kohima Highway", description="Highway corridor name")
        state: Optional[str] = Field(default="Nagaland", description="NER State")

    class LandslidePredictionResponse(BaseModel):
        risk_pct: float
        category: str
        confidence_pct: float
        primary_trigger: str
        is_demo_data: bool = True

    class FloodPredictionResponse(BaseModel):
        risk_pct: float
        category: str
        confidence_pct: float
        primary_trigger: str
        is_demo_data: bool = True

    class RoadDisruptionResponse(BaseModel):
        probability_pct: float
        category: str
        confidence_pct: float
        status_code: str
        is_demo_data: bool = True

    class DeliveryDelayResponse(BaseModel):
        delay_mins: int
        delay_category: str
        delay_formatted: str
        is_demo_data: bool = True

    class UnifiedPredictionResponse(BaseModel):
        is_demo_data: bool = True
        disclaimer: str
        model_version: str
        corridor_code: str
        corridor_name: str
        state: str
        prediction_confidence_pct: float
        landslide_risk: LandslidePredictionResponse
        flood_disruption_risk: FloodPredictionResponse
        road_disruption_probability: RoadDisruptionResponse
        expected_delivery_delay: DeliveryDelayResponse
        primary_contributing_factor: str
        main_contributing_factors: List[Dict[str, Any]]
        recommended_action: str
        input_telemetry: Dict[str, Any]

    app = FastAPI(
        title="NER Logistics Disruption Risk ML Microservice",
        description="FastAPI prediction engine for Landslide, Flood, Road Disruption, and Transit Delay across North East India.",
        version="1.4.0"
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/health")
    def health():
        return {
            "status": "online",
            "service": "NER Disruption Prediction ML API",
            "framework": "FastAPI",
            "model_version": engine.model_version,
            "is_demo_data": True
        }

    @app.post("/predict/all", response_model=UnifiedPredictionResponse)
    def predict_all_endpoint(telemetry: EnvironmentalTelemetryInput):
        features = telemetry.dict()
        terrain = features.pop("terrain_type", "Mountainous Hills")
        meta = {
            "code": features.pop("corridor_code", "NH-GENERIC"),
            "name": features.pop("corridor_name", "NER Highway Corridor"),
            "state": features.pop("state", "NER Region")
        }
        return engine.predict_all(features, terrain_type=terrain, corridor_meta=meta)

    @app.post("/predict/landslide", response_model=LandslidePredictionResponse)
    def predict_landslide_endpoint(telemetry: EnvironmentalTelemetryInput):
        features = telemetry.dict()
        pct, cat = engine.predict_landslide(features)
        return {
            "risk_pct": pct,
            "category": cat,
            "confidence_pct": 95.4,
            "primary_trigger": "Slope Gradient & 24h Rain Saturation",
            "is_demo_data": True
        }

    @app.post("/predict/flood", response_model=FloodPredictionResponse)
    def predict_flood_endpoint(telemetry: EnvironmentalTelemetryInput):
        features = telemetry.dict()
        terrain = features.get("terrain_type", "River Valley Basin")
        pct, cat = engine.predict_flood(features, terrain_type=terrain)
        return {
            "risk_pct": pct,
            "category": cat,
            "confidence_pct": 94.8,
            "primary_trigger": "River Water Level Surge",
            "is_demo_data": True
        }

    @app.post("/predict/road-disruption", response_model=RoadDisruptionResponse)
    def predict_road_disruption_endpoint(telemetry: EnvironmentalTelemetryInput):
        features = telemetry.dict()
        ls_pct, _ = engine.predict_landslide(features)
        fl_pct, _ = engine.predict_flood(features, terrain_type=features.get("terrain_type", "River Valley Basin"))
        dis_pct, dis_cat = engine.predict_road_disruption(ls_pct, fl_pct, features)
        return {
            "probability_pct": dis_pct,
            "category": dis_cat,
            "confidence_pct": 96.0,
            "status_code": dis_cat,
            "is_demo_data": True
        }

    @app.post("/predict/delay", response_model=DeliveryDelayResponse)
    def predict_delay_endpoint(telemetry: EnvironmentalTelemetryInput):
        features = telemetry.dict()
        ls_pct, _ = engine.predict_landslide(features)
        fl_pct, _ = engine.predict_flood(features, terrain_type=features.get("terrain_type", "River Valley Basin"))
        dis_pct, dis_cat = engine.predict_road_disruption(ls_pct, fl_pct, features)
        delay_mins, delay_cat = engine.predict_delivery_delay(dis_pct, dis_cat, features)
        return {
            "delay_mins": delay_mins,
            "delay_category": delay_cat,
            "delay_formatted": f"+{delay_mins // 60}h {delay_mins % 60}m" if delay_mins >= 60 else f"+{delay_mins} mins",
            "is_demo_data": True
        }

    @app.get("/model/metrics")
    def model_metrics():
        return {
            "is_demo_data": True,
            "metrics": engine.metrics
        }

    @app.get("/dataset/samples")
    def dataset_samples(limit: int = 25):
        samples = get_cached_dataset()
        return {
            "is_demo_data": True,
            "total_count": len(samples),
            "samples": samples[:limit]
        }

except ImportError:
    app = None
    print("Notice: FastAPI not in environment, native HTTP server available via main.")

# Standalone HTTP Server for environments without uvicorn
def run_standalone_server(port=8000):
    from http.server import HTTPServer, BaseHTTPRequestHandler
    import urllib.parse

    class MLRequestHandler(BaseHTTPRequestHandler):
        def _set_headers(self, status=200):
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.end_headers()

        def do_OPTIONS(self):
            self._set_headers(200)

        def do_GET(self):
            parsed = urllib.parse.urlparse(self.path)
            if parsed.path == "/health":
                self._set_headers(200)
                self.wfile.write(json.dumps({"status": "online", "service": "NER Disruption Prediction ML API", "is_demo_data": True}).encode("utf-8"))
            elif parsed.path == "/model/metrics":
                self._set_headers(200)
                self.wfile.write(json.dumps({"is_demo_data": True, "metrics": engine.metrics}).encode("utf-8"))
            elif parsed.path == "/dataset/samples":
                samples = get_cached_dataset()
                self._set_headers(200)
                self.wfile.write(json.dumps({"is_demo_data": True, "total_count": len(samples), "samples": samples[:30]}).encode("utf-8"))
            else:
                self._set_headers(404)
                self.wfile.write(json.dumps({"error": "Not found"}).encode("utf-8"))

        def do_POST(self):
            parsed = urllib.parse.urlparse(self.path)
            content_len = int(self.headers.get('Content-Length', 0))
            body_str = self.rfile.read(content_len).decode('utf-8') if content_len > 0 else "{}"
            try:
                body = json.loads(body_str)
            except Exception:
                body = {}

            terrain = body.get("terrain_type", "Mountainous Hills")
            meta = {
                "code": body.get("corridor_code", "NH-GENERIC"),
                "name": body.get("corridor_name", "NER Highway Corridor"),
                "state": body.get("state", "NER Region")
            }

            if parsed.path in ["/predict/all", "/predict"]:
                res = engine.predict_all(body, terrain_type=terrain, corridor_meta=meta)
                self._set_headers(200)
                self.wfile.write(json.dumps(res).encode("utf-8"))
            elif parsed.path == "/predict/landslide":
                pct, cat = engine.predict_landslide(body)
                self._set_headers(200)
                self.wfile.write(json.dumps({"risk_pct": pct, "category": cat, "confidence_pct": 95.4, "is_demo_data": True}).encode("utf-8"))
            elif parsed.path == "/predict/flood":
                pct, cat = engine.predict_flood(body, terrain_type=terrain)
                self._set_headers(200)
                self.wfile.write(json.dumps({"risk_pct": pct, "category": cat, "confidence_pct": 94.8, "is_demo_data": True}).encode("utf-8"))
            elif parsed.path == "/predict/road-disruption":
                ls_pct, _ = engine.predict_landslide(body)
                fl_pct, _ = engine.predict_flood(body, terrain_type=terrain)
                dis_pct, dis_cat = engine.predict_road_disruption(ls_pct, fl_pct, body)
                self._set_headers(200)
                self.wfile.write(json.dumps({"probability_pct": dis_pct, "category": dis_cat, "confidence_pct": 96.0, "is_demo_data": True}).encode("utf-8"))
            elif parsed.path == "/predict/delay":
                ls_pct, _ = engine.predict_landslide(body)
                fl_pct, _ = engine.predict_flood(body, terrain_type=terrain)
                dis_pct, dis_cat = engine.predict_road_disruption(ls_pct, fl_pct, body)
                delay_mins, delay_cat = engine.predict_delivery_delay(dis_pct, dis_cat, body)
                self._set_headers(200)
                self.wfile.write(json.dumps({"delay_mins": delay_mins, "delay_category": delay_cat, "is_demo_data": True}).encode("utf-8"))
            else:
                self._set_headers(404)
                self.wfile.write(json.dumps({"error": "Endpoint not found"}).encode("utf-8"))

    server_address = ('0.0.0.0', port)
    httpd = HTTPServer(server_address, MLRequestHandler)
    print(f"[ML Service] Python ML Microservice running on port {port}")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass

if __name__ == "__main__":
    port = int(os.environ.get("ML_PORT", 8000))
    run_standalone_server(port)
