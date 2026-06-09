# FlowPilot Deployment Guide

This guide provides step-by-step instructions to deploy the FlowPilot Logistics Platform for production. The architecture is split between a **Vercel** deployment for the React frontend and a **Render** deployment for the FastAPI backend.

---

## Part 1: Deploying the Backend to Render

Render is a unified cloud to build and run all your apps and websites. FlowPilot uses Render to host the Python FastAPI backend, machine learning model, and SQLite database.

### Step 1: Sign up & Login
1. Go to [Render.com](https://render.com/) and click **Get Started** or **Dashboard**.
2. Sign up or log in using your GitHub account (recommended) so Render can easily access your repository.

### Step 2: Create a New Web Service
1. On the Render Dashboard, click the **New +** button and select **Web Service**.
2. Connect your GitHub repository containing the FlowPilot project.

### Step 3: Configure the Web Service
In the deployment configuration page, fill out the following settings:
- **Name:** `flowpilot-backend` (or any preferred name).
- **Region:** Choose a region closest to your target audience.
- **Branch:** `main` (or whichever branch holds your production code).
- **Root Directory:** `backend` (This is critical. Render needs to know where the Python backend lives).
- **Runtime:** `Python 3`.
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`

### Step 4: Environment Variables (Secrets)
Scroll down to the **Advanced** tab or click **Environment Variables**. Add the following keys if you are using external APIs (leave blank to run in simulation mode):
- `OPENWEATHER_API_KEY`: Your OpenWeather key.
- `TWILIO_ACCOUNT_SID`: Twilio SID for WhatsApp integration.
- `TWILIO_AUTH_TOKEN`: Twilio Token.
- `TWILIO_TO_NUMBER`: Your verified Twilio destination number.

### Step 5: Deploy
1. Click **Create Web Service**.
2. Render will begin pulling the repository, installing the `requirements.txt` packages, and starting Uvicorn.
3. Once the logs show "Application startup complete", copy the Render URL (e.g., `https://flowpilot-backend.onrender.com`). You will need this for the Vercel frontend.

---

## Part 2: Deploying the Frontend to Vercel

Vercel is the optimal platform for frontend frameworks like React and Vite. 

### Step 1: Sign up & Login
1. Go to [Vercel.com](https://vercel.com/) and click **Log In** or **Sign Up**.
2. Log in using the exact same GitHub account you used previously.

### Step 2: Import the Project
1. On the Vercel dashboard, click **Add New...** and select **Project**.
2. Under "Import Git Repository", find your FlowPilot repository and click **Import**.

### Step 3: Configure the Project
Vercel is generally smart enough to auto-detect Vite projects, but ensure the following are correct:
- **Project Name:** `flowpilot`
- **Framework Preset:** `Vite`
- **Root Directory:** Edit this and set it to `frontend`. (Critical, since the repo is a monorepo).

### Step 4: Build & Output Settings
Expand the **Build and Output Settings** dropdown to confirm they are set to:
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
*(Note: A `vercel.json` is already included in the `frontend` directory to handle SPA routing, so 404 errors are automatically prevented).*

### Step 5: Deploy
1. Click the **Deploy** button.
2. Vercel will install npm packages, build the Vite app, and assign a live URL.

---

## Part 3: Connecting the Frontend to the Backend

Once both are deployed, they need to communicate.

1. Open your live Vercel frontend URL (e.g., `https://flowpilot.vercel.app`).
2. Navigate to the **Settings** page via the left sidebar.
3. In the **Backend Server URL** input field, paste the Render URL you copied earlier (e.g., `https://flowpilot-backend.onrender.com`).
4. Click **Save Settings**.
5. The dashboard should instantly connect to your live Python API.

Your FlowPilot platform is now successfully live!🚀
