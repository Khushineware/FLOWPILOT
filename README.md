# FlowPilot - Real-Time Logistics Intelligence

FlowPilot is a comprehensive logistics and supply chain platform that leverages machine learning to predict shipment delays, optimize routes dynamically using real road distances, and send automated notifications based on live weather data.

## Features Built
- **Backend Intelligence**: Scikit-learn `GradientBoosting` model trained for delay prediction based on distance, weather, traffic, and vehicle type.
- **Dynamic Routing**: Integration with OSRM to fetch real-world road distances and estimate ETAs and carbon emissions.
- **Live Weather Alerts**: OpenWeather API integration triggers dynamic risk alerts for shipments traversing severe weather zones.
- **WhatsApp Notifications**: Twilio integration pushes dispatch and delay alerts directly to stakeholders' phones (with a graceful console fallback).
- **SQLite Database**: Full CRUD capabilities for dispatching, tracking, and managing active shipments.
- **Interactive UI**: A premium, responsive glassmorphism React dashboard with real-time mapping, statistics, and an AI Predictor tool.

## Tech Stack
- **Frontend**: React, Vite, TypeScript, Recharts, Framer Motion, Leaflet
- **Backend**: FastAPI, Python 3.11, Scikit-learn, SQLite, Twilio, OSRM

## Getting Started Locally

### Prerequisites
- Node.js 18+
- Python 3.11+
- Make

### Quick Start
You can run both the frontend and backend servers concurrently using:

```bash
make start
```
*The frontend will be available at `http://localhost:5173` and the backend at `http://localhost:8000`.*

### Configuration (Settings)
Once the app is running, navigate to the **Settings** page in the dashboard to input your API keys:
- `OPENWEATHER_API_KEY` (Used for live weather alerts)
- `TWILIO_ACCOUNT_SID` & `TWILIO_AUTH_TOKEN` (Used for WhatsApp alerts)

*Note: If API keys are not provided, the backend falls back to deterministic simulation logic so the app continues to function seamlessly for demonstrations.*

## Deployment
This project is configured for deployment:
- **Backend (Render)**: Uses `render.yaml`
- **Frontend (Vercel)**: Uses `vercel.json`
