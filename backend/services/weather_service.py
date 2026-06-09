"""
Weather service — fetches live weather from OpenWeather API.
Falls back to simulated data when no API key is configured.
"""
import httpx
import os
import random

WEATHER_KEY = os.getenv("OPENWEATHER_API_KEY", "")
BASE_URL = "https://api.openweathermap.org/data/2.5/weather"


async def get_weather(lat: float, lon: float) -> dict:
    """Fetch current weather for a coordinate. Returns standardized dict."""
    if not WEATHER_KEY:
        return _simulated_weather(lat, lon)

    try:
        async with httpx.AsyncClient(timeout=5) as client:
            r = await client.get(BASE_URL, params={
                "lat": lat, "lon": lon,
                "appid": WEATHER_KEY, "units": "metric",
            })
            if r.status_code != 200:
                return _simulated_weather(lat, lon)

            d = r.json()
            return {
                "condition": d["weather"][0]["main"],
                "rain_mm": d.get("rain", {}).get("1h", 0),
                "wind_kmh": round(d["wind"]["speed"] * 3.6, 1),
                "temp_c": d["main"]["temp"],
                "description": d["weather"][0]["description"],
                "source": "OpenWeather",
            }
    except Exception:
        return _simulated_weather(lat, lon)


def _simulated_weather(lat: float, lon: float) -> dict:
    """Deterministic-ish simulated weather based on coordinates."""
    # Use lat/lon to create repeatable but varied weather
    seed = int((lat * 100 + lon * 10) % 100)
    conditions = ["Clear", "Clouds", "Rain", "Clear", "Clouds", "Clear", "Rain", "Thunderstorm", "Clear", "Clouds"]
    condition = conditions[seed % len(conditions)]

    rain_mm = 0
    if condition == "Rain":
        rain_mm = round(random.uniform(2, 15), 1)
    elif condition == "Thunderstorm":
        rain_mm = round(random.uniform(10, 30), 1)

    return {
        "condition": condition,
        "rain_mm": rain_mm,
        "wind_kmh": round(random.uniform(5, 45), 1) if condition in ("Rain", "Thunderstorm") else round(random.uniform(5, 20), 1),
        "temp_c": round(random.uniform(22, 38), 1),
        "description": condition.lower(),
        "source": "simulated",
    }


def weather_to_risk(weather: dict) -> str:
    """Convert weather dict to risk category."""
    if weather["condition"] in ("Thunderstorm", "Tornado"):
        return "Storm"
    if weather["rain_mm"] > 10 or weather["condition"] == "Rain":
        return "Rain"
    if weather["wind_kmh"] > 50:
        return "Windy"
    return "Clear"


def weather_to_code(weather: dict) -> int:
    """Convert weather to numeric code for ML model. 1=Clear 2=Cloudy 3=Rain 4=Storm."""
    cond = weather["condition"]
    if cond in ("Thunderstorm", "Tornado"):
        return 4
    if cond == "Rain" or weather["rain_mm"] > 5:
        return 3
    if cond in ("Clouds", "Mist", "Fog", "Haze"):
        return 2
    return 1
