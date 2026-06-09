"""
FlowPilot — SQLite database layer.
Replaces static JSON with a real database supporting CRUD operations.
"""
import sqlite3
import json
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "flowpilot.db")
SEED_FILE = os.path.join(os.path.dirname(__file__), "data/shipments.json")

# City coordinate lookup for new shipments
CITY_COORDS = {
    "Mumbai": (19.076, 72.8777),
    "Pune": (18.5204, 73.8567),
    "Delhi": (28.6139, 77.209),
    "Jaipur": (26.9124, 75.7873),
    "Bangalore": (12.9716, 77.5946),
    "Chennai": (13.0827, 80.2707),
    "Hyderabad": (17.385, 78.4867),
    "Vijayawada": (16.5062, 80.648),
    "Ahmedabad": (23.0225, 72.5714),
    "Surat": (21.1702, 72.8311),
    "Kolkata": (22.5726, 88.3639),
    "Bhubaneswar": (20.2961, 85.8245),
    "Lucknow": (26.8467, 80.9462),
    "Varanasi": (25.3176, 82.9739),
    "Chandigarh": (30.7333, 76.7794),
    "Amritsar": (31.634, 74.8723),
    "Nagpur": (21.1458, 79.0882),
    "Indore": (22.7196, 75.8577),
    "Patna": (25.6093, 85.1376),
    "Kochi": (9.9312, 76.2673),
    "Goa": (15.2993, 74.124),
    "Coimbatore": (11.0168, 76.9558),
    "Visakhapatnam": (17.6868, 83.2185),
    "Bhopal": (23.2599, 77.4126),
    "Thiruvananthapuram": (8.5241, 76.9366),
}


def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Create table and seed from JSON if empty."""
    conn = get_conn()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS shipments (
            id TEXT PRIMARY KEY,
            source TEXT NOT NULL,
            destination TEXT NOT NULL,
            source_lat REAL, source_lng REAL,
            dest_lat REAL, dest_lng REAL,
            current_lat REAL, current_lng REAL,
            distance_km REAL,
            vehicle TEXT DEFAULT 'Truck',
            status TEXT DEFAULT 'In Transit',
            eta_hours REAL DEFAULT 0,
            delay_probability INTEGER DEFAULT 0,
            risk TEXT DEFAULT 'Low',
            co2_kg REAL DEFAULT 0,
            departure TEXT,
            driver TEXT DEFAULT 'Unassigned'
        )
    """)
    conn.commit()

    # Seed from JSON if table is empty
    count = conn.execute("SELECT COUNT(*) FROM shipments").fetchone()[0]
    if count == 0 and os.path.exists(SEED_FILE):
        with open(SEED_FILE) as f:
            rows = json.load(f)
        for r in rows:
            cols = ", ".join(r.keys())
            placeholders = ", ".join(["?"] * len(r))
            conn.execute(
                f"INSERT OR IGNORE INTO shipments ({cols}) VALUES ({placeholders})",
                list(r.values()),
            )
        conn.commit()
        print(f"✅ DB seeded with {len(rows)} shipments from JSON")
    else:
        print(f"✅ DB ready ({count} shipments)")

    conn.close()


def get_all_shipments() -> list[dict]:
    conn = get_conn()
    rows = conn.execute("SELECT * FROM shipments").fetchall()
    conn.close()
    return [dict(r) for r in rows]


def get_shipment(shipment_id: str) -> dict | None:
    conn = get_conn()
    row = conn.execute("SELECT * FROM shipments WHERE id = ?", (shipment_id,)).fetchone()
    conn.close()
    return dict(row) if row else None


def create_shipment(data: dict) -> dict:
    """Create a new shipment. Auto-generates ID, coords, and estimates."""
    conn = get_conn()

    # Generate next ID
    last = conn.execute(
        "SELECT id FROM shipments ORDER BY id DESC LIMIT 1"
    ).fetchone()
    if last:
        num = int(last["id"].replace("FP", "")) + 1
    else:
        num = 101
    new_id = f"FP{num}"

    # Look up coordinates
    src_coords = CITY_COORDS.get(data["source"], (20.0, 78.0))
    dst_coords = CITY_COORDS.get(data["destination"], (20.0, 78.0))

    # Calculate estimates
    import math
    dlat = dst_coords[0] - src_coords[0]
    dlng = dst_coords[1] - src_coords[1]
    est_distance = data.get("distance_km") or round(math.sqrt(dlat**2 + dlng**2) * 111 * 1.3, 1)

    vehicle = data.get("vehicle", "Truck")
    co2_factor = {"Truck": 0.12, "Van": 0.09, "Rail": 0.04, "Bike": 0.02}.get(vehicle, 0.12)
    co2_kg = round(est_distance * co2_factor, 1)
    eta_hours = round(est_distance / 55, 1)

    from datetime import datetime, timezone
    now = datetime.now(timezone.utc).isoformat()

    shipment = {
        "id": new_id,
        "source": data["source"],
        "destination": data["destination"],
        "source_lat": src_coords[0],
        "source_lng": src_coords[1],
        "dest_lat": dst_coords[0],
        "dest_lng": dst_coords[1],
        "current_lat": src_coords[0],  # starts at source
        "current_lng": src_coords[1],
        "distance_km": est_distance,
        "vehicle": vehicle,
        "status": "In Transit",
        "eta_hours": eta_hours,
        "delay_probability": 0,
        "risk": "Low",
        "co2_kg": co2_kg,
        "departure": now,
        "driver": data.get("driver", "Unassigned"),
    }

    cols = ", ".join(shipment.keys())
    placeholders = ", ".join(["?"] * len(shipment))
    conn.execute(
        f"INSERT INTO shipments ({cols}) VALUES ({placeholders})",
        list(shipment.values()),
    )
    conn.commit()
    conn.close()
    return shipment


def update_shipment(shipment_id: str, updates: dict) -> dict | None:
    """Update specific fields of a shipment."""
    conn = get_conn()
    existing = conn.execute("SELECT * FROM shipments WHERE id = ?", (shipment_id,)).fetchone()
    if not existing:
        conn.close()
        return None

    allowed = {
        "status", "current_lat", "current_lng", "eta_hours",
        "delay_probability", "risk", "driver",
    }
    filtered = {k: v for k, v in updates.items() if k in allowed}

    if filtered:
        set_clause = ", ".join(f"{k} = ?" for k in filtered)
        conn.execute(
            f"UPDATE shipments SET {set_clause} WHERE id = ?",
            [*filtered.values(), shipment_id],
        )
        conn.commit()

    row = conn.execute("SELECT * FROM shipments WHERE id = ?", (shipment_id,)).fetchone()
    conn.close()
    return dict(row) if row else None


def delete_shipment(shipment_id: str) -> bool:
    conn = get_conn()
    cursor = conn.execute("DELETE FROM shipments WHERE id = ?", (shipment_id,))
    conn.commit()
    conn.close()
    return cursor.rowcount > 0
