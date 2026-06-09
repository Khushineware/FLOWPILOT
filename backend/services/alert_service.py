"""
Alert service — dynamically generates alerts from weather + shipment data.
"""
from services.weather_service import get_weather, weather_to_risk
from database import get_all_shipments


async def generate_alerts() -> list:
    """Generate live alerts based on weather at shipment positions and delay data."""
    shipments = get_all_shipments()

    alerts = []
    for s in shipments:
        if s["status"] == "Delivered":
            continue

        # Check weather at current truck position
        weather = await get_weather(s["current_lat"], s["current_lng"])
        risk = weather_to_risk(weather)

        if risk == "Storm":
            alerts.append({
                "id": f"W-{s['id']}",
                "type": "Weather",
                "severity": "High",
                "title": f"Storm Warning — {s['id']}",
                "description": f"Severe storm near {s['source']}→{s['destination']} route. "
                               f"Wind {weather['wind_kmh']} km/h. Rain {weather['rain_mm']}mm/hr.",
                "location": f"Near {s['source']}",
                "lat": s["current_lat"],
                "lng": s["current_lng"],
                "affected_shipments": [s["id"]],
                "timestamp": s["departure"],
                "icon": "⛈️",
            })
        elif risk == "Rain":
            alerts.append({
                "id": f"R-{s['id']}",
                "type": "Weather",
                "severity": "Medium",
                "title": f"Rain Advisory — {s['id']}",
                "description": f"Rainfall {weather['rain_mm']}mm/hr detected on "
                               f"{s['source']}→{s['destination']} route. Reduced visibility expected.",
                "location": f"Near {s['source']}",
                "lat": s["current_lat"],
                "lng": s["current_lng"],
                "affected_shipments": [s["id"]],
                "timestamp": s["departure"],
                "icon": "🌧️",
            })

        # Flag high delay probability
        if s["delay_probability"] > 65:
            alerts.append({
                "id": f"D-{s['id']}",
                "type": "Delay",
                "severity": "High",
                "title": f"High Delay Risk — {s['id']}",
                "description": f"Delay probability {s['delay_probability']}% for "
                               f"{s['source']}→{s['destination']}. "
                               f"ETA may shift by {round(s['eta_hours'] * 0.3, 1)}h.",
                "location": f"{s['source']} → {s['destination']}",
                "lat": s["current_lat"],
                "lng": s["current_lng"],
                "affected_shipments": [s["id"]],
                "timestamp": s["departure"],
                "icon": "⏰",
            })

        # Flag medium delay probability with bad traffic
        elif s["delay_probability"] > 30 and s["status"] == "In Transit":
            alerts.append({
                "id": f"T-{s['id']}",
                "type": "Traffic",
                "severity": "Low",
                "title": f"Moderate Delay — {s['id']}",
                "description": f"{s['source']}→{s['destination']} showing "
                               f"{s['delay_probability']}% delay risk. Monitoring.",
                "location": f"{s['source']} → {s['destination']}",
                "lat": s["current_lat"],
                "lng": s["current_lng"],
                "affected_shipments": [s["id"]],
                "timestamp": s["departure"],
                "icon": "🚦",
            })

    # Sort by severity
    severity_order = {"High": 0, "Medium": 1, "Low": 2}
    alerts.sort(key=lambda a: severity_order.get(a["severity"], 3))

    return alerts
