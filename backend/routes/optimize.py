from fastapi import APIRouter
import json
import os
from services.route_service import get_real_route

router = APIRouter(tags=["optimize"])

DATA_FILE = os.path.join(os.path.dirname(__file__), "../data/shipments.json")

VEHICLE_FUEL_FACTOR = {"Truck": 8.5, "Van": 5.0, "Rail": 2.0, "Bike": 1.5}
VEHICLE_CO2_FACTOR = {"Truck": 0.12, "Van": 0.09, "Rail": 0.04, "Bike": 0.02}


def _load_shipment(shipment_id: str) -> dict | None:
    with open(DATA_FILE, "r") as f:
        for s in json.load(f):
            if s["id"] == shipment_id:
                return s
    return None


@router.get("/routes/{shipment_id}")
async def get_routes(shipment_id: str, distance_km: float = 300, vehicle: str = "Truck"):
    # Try to get real road distance from OSRM using shipment coordinates
    shipment = _load_shipment(shipment_id)
    route_source = "formula"

    if shipment:
        real_route = await get_real_route(
            shipment["source_lat"], shipment["source_lng"],
            shipment["dest_lat"], shipment["dest_lng"],
        )
        if real_route["source"] != "estimate":
            distance_km = real_route["distance_km"]
            route_source = real_route["source"]
        vehicle = shipment.get("vehicle", vehicle)

    fuel = VEHICLE_FUEL_FACTOR.get(vehicle, 8.5)
    co2 = VEHICLE_CO2_FACTOR.get(vehicle, 0.12)

    base_time = distance_km / 65  # hours at normal speed
    base_cost = distance_km * fuel
    base_co2 = distance_km * co2

    routes = [
        {
            "mode": "Fastest",
            "icon": "⚡",
            "eta_hours": round(base_time * 0.85, 1),
            "cost_inr": round(base_cost * 1.15),
            "co2_kg": round(base_co2 * 1.2, 1),
            "score": 72,
            "description": "Highway express route via NH48",
            "recommended": False,
            "highlights": ["Toll roads used", "Avg speed 85 km/h", "Real-time traffic bypass"],
        },
        {
            "mode": "Cheapest",
            "icon": "💰",
            "eta_hours": round(base_time * 1.2, 1),
            "cost_inr": round(base_cost * 0.78),
            "co2_kg": round(base_co2 * 1.1, 1),
            "score": 68,
            "description": "State highways avoiding toll booths",
            "recommended": False,
            "highlights": ["No toll charges", "Local roads", "20% cost saving"],
        },
        {
            "mode": "Green",
            "icon": "🌱",
            "eta_hours": round(base_time * 1.3, 1),
            "cost_inr": round(base_cost * 0.95),
            "co2_kg": round(base_co2 * 0.68, 1),
            "score": 81,
            "description": "Eco-optimized route with fuel-efficient roads",
            "recommended": False,
            "highlights": ["32% lower emissions", "Smooth gradient roads", "Eco speed profile"],
        },
        {
            "mode": "Balanced",
            "icon": "⚖️",
            "eta_hours": round(base_time * 1.0, 1),
            "cost_inr": round(base_cost * 0.92),
            "co2_kg": round(base_co2 * 0.9, 1),
            "score": 88,
            "description": "Optimal balance of time, cost and emissions",
            "recommended": True,
            "highlights": ["Best overall score", "8% cost saving", "10% lower emissions"],
        },
    ]

    return {
        "shipment_id": shipment_id,
        "vehicle": vehicle,
        "distance_km": distance_km,
        "route_source": route_source,
        "routes": routes,
    }
