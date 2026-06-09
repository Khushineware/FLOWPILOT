from fastapi import APIRouter
from services.alert_service import generate_alerts

router = APIRouter(tags=["alerts"])


@router.get("/alerts")
async def get_alerts():
    """Get dynamically generated alerts from weather + shipment data."""
    alerts = await generate_alerts()

    return {
        "total": len(alerts),
        "high": sum(1 for a in alerts if a["severity"] == "High"),
        "medium": sum(1 for a in alerts if a["severity"] == "Medium"),
        "low": sum(1 for a in alerts if a["severity"] == "Low"),
        "alerts": alerts,
    }


@router.get("/alerts/{alert_id}")
async def get_alert(alert_id: str):
    alerts = await generate_alerts()
    for a in alerts:
        if a["id"] == alert_id:
            return a
    return {"error": "Alert not found"}
