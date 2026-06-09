"""
Route service — fetches real road distances/durations from OSRM (free, no key needed).
Falls back to straight-line estimate if OSRM is unreachable.
"""
import httpx
import math

OSRM_BASE = "http://router.project-osrm.org/route/v1/driving"


async def get_real_route(src_lat: float, src_lng: float, dst_lat: float, dst_lng: float) -> dict:
    """Get real road distance and duration from OSRM."""
    url = f"{OSRM_BASE}/{src_lng},{src_lat};{dst_lng},{dst_lat}"
    try:
        async with httpx.AsyncClient(timeout=8) as client:
            r = await client.get(url, params={"overview": "false", "steps": "false"})
            if r.status_code == 200:
                data = r.json()
                if data.get("routes"):
                    route = data["routes"][0]
                    return {
                        "duration_hours": round(route["duration"] / 3600, 2),
                        "distance_km": round(route["distance"] / 1000, 1),
                        "source": "OSRM",
                    }
    except Exception:
        pass

    # Fallback: haversine estimate
    return _estimate_route(src_lat, src_lng, dst_lat, dst_lng)


def _estimate_route(src_lat: float, src_lng: float, dst_lat: float, dst_lng: float) -> dict:
    """Haversine-based straight-line estimate with road factor."""
    R = 6371  # Earth radius km
    dlat = math.radians(dst_lat - src_lat)
    dlng = math.radians(dst_lng - src_lng)
    a = (math.sin(dlat / 2) ** 2 +
         math.cos(math.radians(src_lat)) * math.cos(math.radians(dst_lat)) *
         math.sin(dlng / 2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    straight_km = R * c
    road_km = round(straight_km * 1.3, 1)  # roads are ~30% longer than straight line
    return {
        "duration_hours": round(road_km / 55, 2),  # avg 55 km/h on Indian roads
        "distance_km": road_km,
        "source": "estimate",
    }
