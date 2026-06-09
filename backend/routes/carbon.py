from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter(tags=["carbon"])

VEHICLE_CO2_FACTOR = {
    "Truck": 0.12,
    "Van": 0.09,
    "Rail": 0.04,
    "Bike": 0.02,
    "EV Truck": 0.03,
    "EV Van": 0.02,
}


class CarbonRequest(BaseModel):
    distance_km: float
    vehicle: str = "Truck"
    load_factor: float = 1.0  # 1.0 = fully loaded


@router.post("/carbon")
def estimate_carbon(req: CarbonRequest):
    factor = VEHICLE_CO2_FACTOR.get(req.vehicle, 0.12)
    co2_kg = round(req.distance_km * factor * req.load_factor, 2)
    trees_equivalent = round(co2_kg / 21.7, 1)  # avg tree absorbs 21.7 kg CO2/year
    green_alternative = round(req.distance_km * VEHICLE_CO2_FACTOR["Rail"], 2)
    saving_kg = round(co2_kg - green_alternative, 2)

    return {
        "vehicle": req.vehicle,
        "distance_km": req.distance_km,
        "co2_kg": co2_kg,
        "trees_equivalent": trees_equivalent,
        "green_alternative_co2_kg": green_alternative,
        "potential_saving_kg": saving_kg,
        "emission_grade": "A" if co2_kg < 15 else ("B" if co2_kg < 30 else "C"),
    }
