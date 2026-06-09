# FlowPilot Product Requirements Document (PRD)

## 1. Product Overview
FlowPilot is a comprehensive logistics and supply chain intelligence platform. It is designed to replace static tracking systems by introducing machine learning models and dynamic external integrations (weather, real road routing, instant messaging) to predict delays before they happen and recommend the optimal routing strategies.

## 2. Target Audience
- **Logistics Managers:** Need a high-level overview of active fleets, delay risks, and CO2 emissions.
- **Fleet Operators:** Require actionable intelligence on route efficiency, fuel costs, and live weather hazards.
- **Customers:** Need accurate ETA predictions and proactive delay notifications.

## 3. Core Features

### 3.1 Interactive Dashboard
- Visual summary of fleet performance: Total shipments, Delayed count, ETA accuracy, Alerts today.
- Dynamic charts (Delay timelines, status distributions).
- Active shipments table with real-time status updates and machine learning risk assessments.

### 3.2 Live Map Tracking
- Visual plotting of active shipment source and destination coordinates on an interactive map.
- Distinct color-coded markers identifying the status (In Transit, Delayed, Delivered).

### 3.3 Dynamic Route Optimization (OSRM)
- Fetches real road distances and network geometry instead of relying on straight-line distances.
- Suggests 4 dynamic paths: Fastest, Cheapest, Green (eco-optimized), and Balanced.
- Automatically calculates estimated ETAs, transit costs (in INR), and CO2 emissions based on the vehicle type.

### 3.4 AI Delay Prediction
- An interactive ML tool that utilizes a trained `GradientBoostingClassifier`.
- Takes route distance, weather conditions, traffic density, and vehicle type as inputs.
- Outputs an exact delay probability, risk classification (High/Medium/Low), and confidence score.

### 3.5 Automated Alerting & Notifications
- Generates dynamic alerts based on a combination of real-time weather data (OpenWeather API) and delay probabilities.
- Twilio integration pushes critical updates (e.g., dispatch notifications, unexpected delays) to stakeholders via WhatsApp.

### 3.6 Data Persistence
- Replaces static mocked arrays with a local SQLite database, supporting fully persistent CRUD operations for shipments and configuration.

## 4. Technical Requirements
- **Frontend:** React, Vite, TypeScript. UI components built with Lucide icons, Framer Motion for animations, and Recharts for data visualization.
- **Backend:** FastAPI (Python), providing asynchronous RESTful endpoints.
- **Data Persistence:** SQLite embedded database for shipment and configuration tracking.
- **Machine Learning:** `scikit-learn` used for dataset training, exporting a serialized `.pkl` model for fast inference.
- **Integrations:** OpenStreetMap/Leaflet (UI mapping), OpenWeather API (meteorological data), OSRM (route geometry), Twilio (WhatsApp messaging).

## 5. Success Metrics
- Increase in ETA accuracy against initial estimates.
- Reduction in manual dispatcher routing checks.
- Successful completion of continuous frontend/backend deployments.
