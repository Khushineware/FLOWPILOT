# FlowPilot Architecture Document

## System Overview
FlowPilot is structured as a modern decoupling of a static single-page application (SPA) frontend and an asynchronous API backend. It leverages an event-driven design to integrate external intelligence services while providing a highly responsive user experience.

---

## 1. Frontend Architecture
**Directory:** `/frontend`
**Framework:** React 18, Vite, TypeScript

### Key Components
- **State & Data Fetching:** Utilizes local component state and `useEffect` hooks mapped to an API service layer (`src/services/api.ts`). Axios handles all asynchronous requests to the backend.
- **Routing:** Handled gracefully on a single page using conditional rendering (for hackathon speed) or standard React Router mechanics.
- **UI Design System:** Custom vanilla CSS (`index.css`) defining variables for a glassmorphism dark-mode aesthetic. 
- **Mapping:** `react-leaflet` wrapped around OpenStreetMap tiles.
- **Configuration:** Local user settings override environment variables via `localStorage` allowing switching between local and remote backends.

---

## 2. Backend Architecture
**Directory:** `/backend`
**Framework:** FastAPI, Python 3.11+

### Core Modules
- **`main.py`:** Application entry point. Registers routers, CORS middleware, and handles the `startup` event (which initializes the database).
- **`database.py`:** A lightweight wrapper around `sqlite3`. Manages connection factories, table creation (`shipments`), and provides atomic CRUD functions. Automatically seeds data from JSON if the table is empty.
- **`routes/`:** Segmented API routers.
  - `shipments.py`: CRUD endpoints. Uses `BackgroundTasks` to trigger WhatsApp alerts off the main execution thread.
  - `predict.py`: Houses the `/api/predict-delay` endpoint. Deserializes the ML model on startup for fast, memory-resident inference.
  - `optimize.py`: Handles coordinate lookups and proxies requests to the OSRM routing engine.
  - `alerts.py`: Consolidates weather and shipment data to generate immediate risk reports.
  - `config.py`: Allows real-time `.env` modifications from the frontend.

### Services Layer (`backend/services/`)
- **`route_service.py`**: Interacts with the public OSRM API. Falls back to a Haversine geometric calculation if the network fails.
- **`weather_service.py`**: Interacts with OpenWeather. Falls back to deterministic coordinate-based simulation if the API key is missing.
- **`whatsapp_service.py`**: Utilizes the `twilio` Python SDK. Automatically degrades to `print()` console simulations if credentials are not provided.

---

## 3. Machine Learning Pipeline
**Directory:** `/backend/ml/`
- **Data:** `data/shipments.csv` contains historical tracking data.
- **Training Script:** `train.py` reads the CSV, normalizes categorical string fields into numerical features, and trains a `GradientBoostingClassifier`.
- **Artifact:** Outputs a `model.pkl` binary, which the `predict` router loads into memory.

---

## 4. Deployment Strategy
- **Frontend (Vercel):** `vercel.json` intercepts routing requests to prevent 404s and serves the optimized `dist` bundle created via `npm run build`.
- **Backend (Render):** `render.yaml` orchestrates a Python web service environment, executing `uvicorn main:app --host 0.0.0.0 --port $PORT`.

---

## 5. Security & Environment Variables
Secrets are strictly held out of version control and are injected via `.env` or the platform's secret manager:
- `OPENWEATHER_API_KEY`
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_TO_NUMBER`
