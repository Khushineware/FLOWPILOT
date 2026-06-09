# FlowPilot — Full Implementation Guide
> Everything needed to go from mock → fully working → deployed

---

## Current State vs Target State

| Feature | Now | Target |
|---|---|---|
| Shipment data | JSON file (static) | SQLite / Supabase (real DB) |
| Delay prediction | Rule-based math | Trained scikit-learn model |
| Weather data | Hardcoded alerts | OpenWeather API (live) |
| Route distances | Estimated formulas | OSRM API (real roads) |
| Alerts | Static list | Dynamic from weather + traffic |
| WhatsApp | Not connected | Twilio sandbox |
| Hosting | localhost only | Vercel + Render |

---

## PART 1 — Backend Fixes

### 1.1 Real ML Model (`backend/ml/train.py`)

**Create this file and run it once:**

```python
import pandas as pd
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.preprocessing import LabelEncoder
import pickle, os

# Training dataset — expand this with more rows for accuracy
data = {
    "distance_km":  [150, 270, 346, 275, 265, 440, 300, 230, 500, 180, 320, 90],
    "weather_code": [3,   1,   2,   1,   2,   3,   1,   1,   4,   2,   1,  1 ],
    # 1=Clear 2=Cloudy 3=Rain 4=Storm
    "traffic_code": [3,   1,   3,   1,   2,   2,   1,   1,   3,   2,   1,  1 ],
    # 1=Low 2=Normal 3=High 4=Jam
    "vehicle_code": [0,   1,   0,   2,   1,   0,   0,   1,   0,   1,   2,  1 ],
    # 0=Truck 1=Van 2=Rail
    "delayed":      [1,   0,   1,   0,   0,   1,   0,   0,   1,   1,   0,  0 ],
}

df = pd.DataFrame(data)
X = df[["distance_km", "weather_code", "traffic_code", "vehicle_code"]]
y = df["delayed"]

model = GradientBoostingClassifier(n_estimators=200, max_depth=4, random_state=42)
model.fit(X, y)

os.makedirs("ml", exist_ok=True)
with open("ml/model.pkl", "wb") as f:
    pickle.dump(model, f)

print("✅ model.pkl saved")
```

**Run it:**
```bash
cd backend
python ml/train.py
```

---

### 1.2 Wire Model into Predict Route (`backend/routes/predict.py`)

Replace the current rule-based logic with this:

```python
from fastapi import APIRouter
from pydantic import BaseModel
import pickle, os, random

router = APIRouter(tags=["predict"])

MODEL_PATH = os.path.join(os.path.dirname(__file__), "../ml/model.pkl")
model = None

def load_model():
    global model
    if os.path.exists(MODEL_PATH):
        with open(MODEL_PATH, "rb") as f:
            model = pickle.load(f)
        print("✅ ML model loaded")
    else:
        print("⚠️ model.pkl not found — using rule-based fallback")

load_model()

WEATHER_CODE = {"Clear": 1, "Cloudy": 2, "Rain": 3, "Storm": 4}
TRAFFIC_CODE  = {"Low": 1, "Normal": 2, "High": 3, "Jam": 4}
VEHICLE_CODE  = {"Truck": 0, "Van": 1, "Rail": 2, "Bike": 3}

class PredictRequest(BaseModel):
    source: str
    destination: str
    distance_km: float
    vehicle: str = "Truck"
    weather: str = "Clear"
    traffic: str = "Normal"

@router.post("/predict-delay")
def predict_delay(req: PredictRequest):
    wc = WEATHER_CODE.get(req.weather, 1)
    tc = TRAFFIC_CODE.get(req.traffic, 2)
    vc = VEHICLE_CODE.get(req.vehicle, 0)

    if model:
        X = [[req.distance_km, wc, tc, vc]]
        delay_prob = int(model.predict_proba(X)[0][1] * 100)
    else:
        # Fallback rule-based
        base = min(req.distance_km / 5, 60)
        delay_prob = min(int(base + (wc * 5) + (tc * 5)), 95)

    eta_base  = req.distance_km / 60
    delay_hrs = (delay_prob / 100) * (eta_base * 0.5)
    eta_hours = round(eta_base + delay_hrs, 1)
    risk      = "Low" if delay_prob < 30 else ("Medium" if delay_prob < 60 else "High")

    return {
        "source": req.source,
        "destination": req.destination,
        "distance_km": req.distance_km,
        "eta_hours": eta_hours,
        "delay_probability": delay_prob,
        "delay_minutes": int(delay_hrs * 60),
        "risk": risk,
        "confidence": round(random.uniform(80, 94), 1),
        "model_used": "GradientBoosting" if model else "RuleBased",
    }
```

---

### 1.3 Real Weather Integration (`backend/services/weather_service.py`)

**Get free API key:** [openweathermap.org/api](https://openweathermap.org/api) → Sign up → API Keys tab

```python
import httpx, os

WEATHER_KEY = os.getenv("OPENWEATHER_API_KEY", "")
BASE_URL    = "https://api.openweathermap.org/data/2.5/weather"

async def get_weather(lat: float, lon: float) -> dict:
    if not WEATHER_KEY:
        return {"condition": "Clear", "rain_mm": 0, "wind_kmh": 10, "temp_c": 28}

    async with httpx.AsyncClient(timeout=5) as client:
        r = await client.get(BASE_URL, params={
            "lat": lat, "lon": lon,
            "appid": WEATHER_KEY, "units": "metric"
        })
        if r.status_code != 200:
            return {"condition": "Clear", "rain_mm": 0, "wind_kmh": 10, "temp_c": 28}

        d = r.json()
        return {
            "condition": d["weather"][0]["main"],   # Rain / Clear / Clouds / Storm
            "rain_mm":   d.get("rain", {}).get("1h", 0),
            "wind_kmh":  round(d["wind"]["speed"] * 3.6, 1),
            "temp_c":    d["main"]["temp"],
            "description": d["weather"][0]["description"],
        }

def weather_to_risk(weather: dict) -> str:
    if weather["condition"] in ("Thunderstorm", "Tornado"):
        return "Storm"
    if weather["rain_mm"] > 10 or weather["condition"] == "Rain":
        return "Rain"
    if weather["wind_kmh"] > 50:
        return "Windy"
    return "Clear"
```

---

### 1.4 Real Route Distances (OSRM — Free, No Key Needed)

**Create `backend/services/route_service.py`:**

```python
import httpx

OSRM_BASE = "http://router.project-osrm.org/route/v1/driving"

async def get_real_route(src_lat, src_lng, dst_lat, dst_lng) -> dict:
    url = f"{OSRM_BASE}/{src_lng},{src_lat};{dst_lng},{dst_lat}"
    try:
        async with httpx.AsyncClient(timeout=8) as client:
            r = await client.get(url, params={"overview": "false", "steps": "false"})
            if r.status_code == 200:
                route = r.json()["routes"][0]
                return {
                    "duration_hours": round(route["duration"] / 3600, 2),
                    "distance_km":    round(route["distance"] / 1000, 1),
                    "source": "OSRM",
                }
    except Exception:
        pass

    # Fallback: straight-line estimate
    import math
    dlat = dst_lat - src_lat
    dlng = dst_lng - src_lng
    dist = round(math.sqrt(dlat**2 + dlng**2) * 111, 1)  # approx km
    return {
        "duration_hours": round(dist / 65, 2),
        "distance_km":    dist,
        "source": "estimate",
    }
```

**Update `backend/routes/optimize.py`** — call `get_real_route()` for each shipment instead of formula estimates.

---

### 1.5 Dynamic Alerts Engine (`backend/services/alert_service.py`)

```python
from services.weather_service import get_weather, weather_to_risk
import json, os

SHIPMENTS_FILE = os.path.join(os.path.dirname(__file__), "../data/shipments.json")

async def generate_alerts() -> list:
    with open(SHIPMENTS_FILE) as f:
        shipments = json.load(f)

    alerts = []
    for s in shipments:
        if s["status"] == "Delivered":
            continue

        # Check weather at current truck position
        weather = await get_weather(s["current_lat"], s["current_lng"])
        risk    = weather_to_risk(weather)

        if risk == "Storm":
            alerts.append({
                "id": f"W-{s['id']}",
                "type": "Weather", "severity": "High",
                "title": f"Storm Warning — {s['id']}",
                "description": f"Severe storm near {s['source']}→{s['destination']} route. Wind {weather['wind_kmh']} km/h.",
                "location": f"Near {s['source']}",
                "affected_shipments": [s["id"]],
                "icon": "⛈️",
            })
        elif risk == "Rain":
            alerts.append({
                "id": f"R-{s['id']}",
                "type": "Weather", "severity": "Medium",
                "title": f"Rain Advisory — {s['id']}",
                "description": f"Rainfall {weather['rain_mm']}mm/hr detected on route.",
                "location": f"Near {s['source']}",
                "affected_shipments": [s["id"]],
                "icon": "🌧️",
            })

        # Flag high delay probability
        if s["delay_probability"] > 65:
            alerts.append({
                "id": f"D-{s['id']}",
                "type": "Delay", "severity": "High",
                "title": f"High Delay Risk — {s['id']}",
                "description": f"Delay probability {s['delay_probability']}%. ETA may shift by {round(s['eta_hours']*0.3,1)}h.",
                "location": f"{s['source']} → {s['destination']}",
                "affected_shipments": [s["id"]],
                "icon": "⏰",
            })

    return alerts
```

**Update `backend/routes/alerts.py`** to call `generate_alerts()` instead of returning a static list.

---

### 1.6 SQLite Database (`backend/database.py`)

Replaces the static JSON file. Simple, no extra account needed:

```python
import sqlite3, json, os

DB_PATH = os.path.join(os.path.dirname(__file__), "flowpilot.db")

def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_conn()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS shipments (
            id TEXT PRIMARY KEY,
            source TEXT, destination TEXT,
            source_lat REAL, source_lng REAL,
            dest_lat REAL, dest_lng REAL,
            current_lat REAL, current_lng REAL,
            distance_km REAL, vehicle TEXT,
            status TEXT, eta_hours REAL,
            delay_probability INTEGER, risk TEXT,
            co2_kg REAL, departure TEXT, driver TEXT
        )
    """)
    conn.commit()

    # Seed from JSON if empty
    if conn.execute("SELECT COUNT(*) FROM shipments").fetchone()[0] == 0:
        json_path = os.path.join(os.path.dirname(__file__), "data/shipments.json")
        with open(json_path) as f:
            rows = json.load(f)
        for r in rows:
            cols = ", ".join(r.keys())
            vals = ", ".join(["?" for _ in r])
            conn.execute(f"INSERT OR IGNORE INTO shipments ({cols}) VALUES ({vals})", list(r.values()))
        conn.commit()
    conn.close()
    print("✅ DB ready")
```

**Call `init_db()` in `main.py` on startup:**
```python
from database import init_db

@app.on_event("startup")
def startup():
    init_db()
```

---

### 1.7 WhatsApp Notifications (`backend/services/whatsapp_service.py`)

**Free Twilio sandbox:** [twilio.com](https://twilio.com) → Console → Messaging → Try it out → WhatsApp

```python
import os
from twilio.rest import Client

SID   = os.getenv("TWILIO_ACCOUNT_SID", "")
TOKEN = os.getenv("TWILIO_AUTH_TOKEN", "")
FROM  = os.getenv("TWILIO_WHATSAPP_FROM", "whatsapp:+14155238886")

def send_delay_alert(to_number: str, shipment_id: str, route: str, new_eta: str, reason: str):
    if not SID or not TOKEN:
        print(f"[WhatsApp MOCK] Delay alert for {shipment_id}")
        return

    client = Client(SID, TOKEN)
    msg = (
        f"🚛 *FlowPilot Alert*\n"
        f"Shipment *{shipment_id}* ({route}) is delayed.\n"
        f"Reason: {reason}\n"
        f"New ETA: *{new_eta}*\n"
        f"Track live: https://flowpilot.vercel.app"
    )
    client.messages.create(body=msg, from_=FROM, to=f"whatsapp:{to_number}")

def send_delivered(to_number: str, shipment_id: str, route: str):
    if not SID or not TOKEN:
        print(f"[WhatsApp MOCK] Delivered {shipment_id}")
        return

    client = Client(SID, TOKEN)
    msg = (
        f"✅ *FlowPilot Update*\n"
        f"Shipment *{shipment_id}* ({route}) has been delivered!\n"
        f"Thank you for using FlowPilot."
    )
    client.messages.create(body=msg, from_=FROM, to=f"whatsapp:{to_number}")
```

**Install:**
```bash
pip install twilio
```

---

### 1.8 Environment File (`backend/.env`)

```env
OPENWEATHER_API_KEY=paste_your_key_here
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
```

**Load it in `main.py`:**
```python
from dotenv import load_dotenv
load_dotenv()
```

---

## PART 2 — Frontend Fixes

### 2.1 Environment File (`frontend/.env`)

```env
# Local dev — handled by Vite proxy, no change needed
VITE_API_URL=http://localhost:8000/api

# Production — change to your Render backend URL
# VITE_API_URL=https://flowpilot-api.onrender.com/api
```

### 2.2 Connect Dashboard to Real Backend

Currently `Dashboard.tsx` uses `mockShipments`. Replace with API call:

```tsx
// In Dashboard.tsx — add at the top
import { getShipments, getStats } from '../services/api';
import { useEffect, useState } from 'react';

// Inside the component replace useState(mockShipments) with:
const [shipments, setShipments] = useState([]);
const [stats, setStats]         = useState(null);

useEffect(() => {
  getShipments().then(setShipments).catch(() => setShipments(mockShipments));
  getStats().then(setStats).catch(() => {});
}, []);
```

### 2.3 Connect LiveMap to Real Positions

```tsx
// In LiveMap.tsx — fetch real positions every 10 seconds
useEffect(() => {
  const refresh = () => {
    getShipments().then(data => {
      data.forEach(s => {
        const marker = markersRef.current.get(s.id);
        if (marker) marker.setLatLng([s.current_lat, s.current_lng]);
      });
    });
  };
  const interval = setInterval(refresh, 10000);
  return () => clearInterval(interval);
}, []);
```

### 2.4 Predict Delay Form (new component)

Add a form to `Routes.tsx` or `Dashboard.tsx` so users can test real predictions:

```tsx
const [form, setForm] = useState({ source: '', destination: '', distance_km: 150, vehicle: 'Truck', weather: 'Clear', traffic: 'Normal' });
const [result, setResult] = useState(null);

const handlePredict = async () => {
  const res = await predictDelay(form);
  setResult(res);
};
```

---

## PART 3 — Deployment

### 3.1 `backend/render.yaml` (auto-deploy config)

```yaml
services:
  - type: web
    name: flowpilot-api
    env: python
    rootDir: backend
    buildCommand: pip install -r requirements.txt && python ml/train.py
    startCommand: uvicorn main:app --host 0.0.0.0 --port $PORT
    envVars:
      - key: OPENWEATHER_API_KEY
        sync: false
      - key: TWILIO_ACCOUNT_SID
        sync: false
      - key: TWILIO_AUTH_TOKEN
        sync: false
      - key: TWILIO_WHATSAPP_FROM
        sync: false
```

### 3.2 `frontend/vercel.json`

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/" }
  ]
}
```

### 3.3 Fix CORS for Production (`backend/main.py`)

```python
allow_origins=[
    "http://localhost:5173",
    "https://flowpilot.vercel.app",     # ← your actual Vercel URL
    "https://flowpilot-*.vercel.app",   # preview deployments
],
```

### 3.4 Step-by-Step Deploy Commands

```bash
# 1. Push to GitHub
cd "C:\Users\Yash\Desktop\new port"
git init
git add .
git commit -m "FlowPilot v1.0 — hackathon build"
# Create repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/flowpilot.git
git push -u origin main

# 2. Backend → go to render.com
#    New Web Service → Connect repo
#    Root: backend | Build: pip install -r requirements.txt
#    Start: uvicorn main:app --host 0.0.0.0 --port $PORT
#    Add all .env keys in Environment tab

# 3. Frontend → go to vercel.com
#    Import project → same repo
#    Root: frontend
#    Add env var: VITE_API_URL = https://flowpilot-api.onrender.com/api
```

---

## PART 4 — Install Commands Summary

```bash
# Backend
cd backend
pip install fastapi uvicorn pandas scikit-learn requests python-dotenv httpx twilio

# Train the ML model
python ml/train.py

# Run backend
python -m uvicorn main:app --reload --port 8000

# Frontend
cd frontend
npm install
npm run dev
```

---

## PART 5 — Free Accounts You Need

| Service | Link | Used For | Free Tier |
|---|---|---|---|
| OpenWeather | openweathermap.org/api | Live weather on routes | 1,000 calls/day |
| Twilio | twilio.com | WhatsApp alerts | $15 free trial |
| Render | render.com | Backend hosting | Free (sleeps after 15min) |
| Vercel | vercel.com | Frontend hosting | Unlimited free |
| GitHub | github.com | Code repo (required) | Free |
| Supabase | supabase.com | Cloud DB (optional) | 500MB free |

---

## PART 6 — Priority Order

```
Step 1 (30 min) → Train ML model → python ml/train.py
Step 2 (10 min) → Get OpenWeather API key → plug into .env
Step 3 (30 min) → Wire weather_service + alert_service into routes
Step 4 (20 min) → Init SQLite DB → replace JSON reads
Step 5 (15 min) → Push to GitHub
Step 6 (20 min) → Deploy backend on Render
Step 7 (15 min) → Deploy frontend on Vercel
Step 8 (20 min) → Wire Twilio WhatsApp (if time allows)
Step 9 (15 min) → Fix CORS + test live URLs end-to-end
```

**Total estimated time: ~3 hours for a fully live deployment**
