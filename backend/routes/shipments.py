from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import Optional
from database import get_all_shipments, get_shipment, create_shipment, update_shipment, delete_shipment
from services.whatsapp_service import send_whatsapp_alert

router = APIRouter(tags=["shipments"])

class CreateShipmentRequest(BaseModel):
    source: str
    destination: str
    vehicle: str = "Truck"
    driver: str = "Unassigned"
    distance_km: Optional[float] = None

class UpdateShipmentRequest(BaseModel):
    status: Optional[str] = None
    current_lat: Optional[float] = None
    current_lng: Optional[float] = None
    eta_hours: Optional[float] = None
    delay_probability: Optional[int] = None
    risk: Optional[str] = None
    driver: Optional[str] = None

@router.get("/shipments")
def list_shipments():
    return get_all_shipments()

@router.get("/shipments/{shipment_id}")
def get_one_shipment(shipment_id: str):
    s = get_shipment(shipment_id)
    if not s:
        raise HTTPException(status_code=404, detail="Shipment not found")
    return s

@router.post("/shipments", status_code=201)
def create_new_shipment(req: CreateShipmentRequest, bg_tasks: BackgroundTasks):
    shipment = create_shipment(req.model_dump(exclude_none=True))
    
    # Notify on dispatch
    msg = f"New dispatch: {req.source} to {req.destination} via {req.vehicle}.\nDriver: {req.driver}\nETA: {shipment['eta_hours']} hrs."
    bg_tasks.add_task(send_whatsapp_alert, shipment["id"], msg)
    
    return shipment

@router.put("/shipments/{shipment_id}")
def update_existing_shipment(shipment_id: str, req: UpdateShipmentRequest, bg_tasks: BackgroundTasks):
    updates = req.model_dump(exclude_none=True)
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    # Check if status is transitioning to Delayed
    old_shipment = get_shipment(shipment_id)
    result = update_shipment(shipment_id, updates)
    if not result:
        raise HTTPException(status_code=404, detail="Shipment not found")
        
    if "status" in updates and updates["status"] == "Delayed" and old_shipment.get("status") != "Delayed":
        msg = f"⚠️ Status Update: Shipment is now DELAYED.\nLocation: {result['source']} -> {result['destination']}\nRisk: {result.get('risk', 'High')}"
        bg_tasks.add_task(send_whatsapp_alert, shipment_id, msg)

    return result


@router.delete("/shipments/{shipment_id}")
def delete_existing_shipment(shipment_id: str):
    if not delete_shipment(shipment_id):
        raise HTTPException(status_code=404, detail="Shipment not found")
    return {"message": f"Shipment {shipment_id} deleted"}


@router.get("/stats")
def get_stats():
    shipments = get_all_shipments()
    total = len(shipments)
    if total == 0:
        return {
            "total": 0, "delayed": 0, "on_time": 0, "in_transit": 0,
            "delivered": 0, "avg_delay_probability": 0, "eta_accuracy": 100,
            "alerts_today": 0,
        }

    delayed = sum(1 for s in shipments if s["status"] == "Delayed")
    on_time = sum(1 for s in shipments if s["status"] == "On Time")
    in_transit = sum(1 for s in shipments if s["status"] == "In Transit")
    delivered = sum(1 for s in shipments if s["status"] == "Delivered")
    avg_delay_prob = round(
        sum(s["delay_probability"] for s in shipments) / total, 1
    )
    high_risk = sum(1 for s in shipments if s["delay_probability"] > 60)

    return {
        "total": total,
        "delayed": delayed,
        "on_time": on_time,
        "in_transit": in_transit,
        "delivered": delivered,
        "avg_delay_probability": avg_delay_prob,
        "eta_accuracy": round(100 - avg_delay_prob, 1),
        "alerts_today": delayed + high_risk,
    }
