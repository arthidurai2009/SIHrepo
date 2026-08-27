import os
import json
import asyncio
from datetime import datetime
from typing import List, Optional, Dict, Any

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends, HTTPException, Query
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import desc

from .db import get_db, engine, Base
from .models import User, AlertLog, GeoHazardZone
from .risk_engine import calculate_landslide_factor_of_safety
from .weather_service import get_realtime_weather
from .sms_service import dispatch_emergency_sms
from .auth import (
    create_access_token, 
    verify_access_token, 
    DEFAULT_MANAGER_EMAIL, 
    DEFAULT_MANAGER_PASSWORD
)

app = FastAPI(
    title="TerrainGuard API",
    description="Life-Saving Landslide Early Warning & Emergency Response Backend",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

# ----------------- Real-time WebSocket Manager ----------------- #
class ConnectionManager:
    def __init__(self):
        self.manager_connections: List[WebSocket] = []
        self.alert_connections: List[WebSocket] = []

    async def connect_manager(self, websocket: WebSocket):
        await websocket.accept()
        self.manager_connections.append(websocket)
        print(f"[WebSocket] Manager client connected. Total: {len(self.manager_connections)}")

    def disconnect_manager(self, websocket: WebSocket):
        if websocket in self.manager_connections:
            self.manager_connections.remove(websocket)
            print(f"[WebSocket] Manager client disconnected. Total: {len(self.manager_connections)}")

    async def connect_alert(self, websocket: WebSocket):
        await websocket.accept()
        self.alert_connections.append(websocket)

    def disconnect_alert(self, websocket: WebSocket):
        if websocket in self.alert_connections:
            self.alert_connections.remove(websocket)

    async def broadcast_manager(self, message: dict):
        for connection in list(self.manager_connections):
            try:
                await connection.send_json(message)
            except Exception:
                self.disconnect_manager(connection)

    async def broadcast_all(self, message: dict):
        all_conns = list(self.manager_connections) + list(self.alert_connections)
        for connection in all_conns:
            try:
                await connection.send_json(message)
            except Exception:
                pass

ws_manager = ConnectionManager()

# ----------------- Startup & Database Seeding ----------------- #
@app.on_event("startup")
async def startup_event():
    # Create tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    # Seed initial data
    from .db import AsyncSessionLocal
    async with AsyncSessionLocal() as db:
        # 1. Check Manager
        mgr_query = await db.execute(select(User).where(User.is_manager == True))
        manager_user = mgr_query.scalars().first()
        if not manager_user:
            manager = User(
                name="Central Emergency Commander",
                email=DEFAULT_MANAGER_EMAIL,
                phone="+1-800-TERRAIN",
                language="en",
                status="Safe",
                is_manager=True,
                emergency_contacts=json.dumps(["+18008377246", "+112"])
            )
            db.add(manager)

        # 2. Check Demo Citizens
        user_query = await db.execute(select(User).where(User.is_manager == False))
        if len(user_query.scalars().all()) == 0:
            demo_users = [
                User(
                    name="Rajesh Kumar",
                    email="rajesh.k@example.com",
                    phone="+919876543210",
                    language="ta", # Tamil
                    status="Safe",
                    last_lat=11.4102,
                    last_lon=76.6950,
                    emergency_contacts=json.dumps(["+919876500001", "+919876500002"])
                ),
                User(
                    name="Ananya Nair",
                    email="ananya.n@example.com",
                    phone="+919847123456",
                    language="ml", # Malayalam
                    status="At-Risk",
                    last_lat=11.5350,
                    last_lon=76.1200,
                    emergency_contacts=json.dumps(["+919847100001"])
                ),
                User(
                    name="Amit Sharma",
                    email="amit.s@example.com",
                    phone="+919816098765",
                    language="hi", # Hindi
                    status="Safe",
                    last_lat=31.1048,
                    last_lon=77.1734,
                    emergency_contacts=json.dumps(["+919816000001"])
                ),
                User(
                    name="Carlos Rodriguez",
                    email="carlos.r@example.com",
                    phone="+14155551234",
                    language="es", # Spanish
                    status="Safe",
                    last_lat=11.4150,
                    last_lon=76.7050,
                    emergency_contacts=json.dumps(["+14155559999"])
                ),
                User(
                    name="Deepa Venkataraman",
                    email="deepa.v@example.com",
                    phone="+919443211223",
                    language="ta", # Tamil
                    status="Safe",
                    last_lat=11.4080,
                    last_lon=76.6910,
                    emergency_contacts=json.dumps(["+919443200001"])
                )
            ]
            db.add_all(demo_users)

        # 3. Check Danger Zones
        zone_query = await db.execute(select(GeoHazardZone))
        if len(zone_query.scalars().all()) == 0:
            demo_zones = [
                GeoHazardZone(
                    name="Meppadi Steep Ridge (Sector A)",
                    region="Wayanad Hills",
                    lat=11.5360,
                    lon=76.1220,
                    radius_m=350.0,
                    danger_level="Extreme",
                    risk_percentage=88.0,
                    safety_percentage=12.0,
                    soil_type="Clayey Silt / Weathered Granulite",
                    slope_deg=44.0,
                    rainfall_threshold_mm=40.0
                ),
                GeoHazardZone(
                    name="Coonoor Gorge Pass (Sector B)",
                    region="Nilgiris Range",
                    lat=11.4120,
                    lon=76.6980,
                    radius_m=420.0,
                    danger_level="High",
                    risk_percentage=72.0,
                    safety_percentage=28.0,
                    soil_type="Lateritic Soil / Colluvium",
                    slope_deg=37.0,
                    rainfall_threshold_mm=50.0
                ),
                GeoHazardZone(
                    name="Kotagiri Terrace Road (Sector C)",
                    region="Nilgiris Range",
                    lat=11.4280,
                    lon=76.6850,
                    radius_m=280.0,
                    danger_level="Moderate",
                    risk_percentage=48.0,
                    safety_percentage=52.0,
                    soil_type="Sandy Clay Loam",
                    slope_deg=26.0,
                    rainfall_threshold_mm=65.0
                ),
                GeoHazardZone(
                    name="Ooty Botanical Basin (Sector Safe-1)",
                    region="Nilgiris Valley",
                    lat=11.4050,
                    lon=76.7020,
                    radius_m=500.0,
                    danger_level="Safe",
                    risk_percentage=14.0,
                    safety_percentage=86.0,
                    soil_type="Bedrock Basalt / Stable Topsoil",
                    slope_deg=9.0,
                    rainfall_threshold_mm=100.0
                )
            ]
            db.add_all(demo_zones)
        
        await db.commit()
    print("[TerrainGuard] Database initialized and seeded successfully.")

# ----------------- Request / Response Schemas ----------------- #
class LoginRequest(BaseModel):
    email: str
    password: str

class SOSRequest(BaseModel):
    user_id: Optional[int] = None
    user_name: Optional[str] = "Citizen in Distress"
    lat: float
    lon: float
    message: Optional[str] = "EMERGENCY: User reported trapped / Landslide risk"
    phone: Optional[str] = None
    language: Optional[str] = "en"
    emergency_contacts: Optional[List[str]] = None

class LocationPingRequest(BaseModel):
    user_id: Optional[int] = None
    lat: float
    lon: float
    stationary_duration_seconds: Optional[int] = 0

class CalculateRiskRequest(BaseModel):
    slope_deg: float
    rainfall_mm_h: float
    soil_saturation: Optional[float] = 70.0
    soil_type: Optional[str] = "Clay Loam"

class ResolveAlertRequest(BaseModel):
    alert_id: int
    resolution_notes: Optional[str] = "Rescue team dispatched and area secured"

# ----------------- API Endpoints ----------------- #

@app.get("/")
async def root():
    return {
        "system": "TerrainGuard Landslide Early Warning & Emergency Response API",
        "status": "OPERATIONAL",
        "emergency_helpline": "+1-800-TERRAIN",
        "timestamp": datetime.utcnow().isoformat()
    }

# 1. Manager Authentication
@app.post("/api/auth/login")
async def login(req: LoginRequest):
    if req.email == DEFAULT_MANAGER_EMAIL and req.password == DEFAULT_MANAGER_PASSWORD:
        token = create_access_token(user_id=1, email=req.email, is_manager=True)
        return {
            "success": True,
            "token": token,
            "user": {
                "id": 1,
                "name": "General Manager Alex Rivera",
                "email": req.email,
                "is_manager": True,
                "role": "General Emergency Commander",
                "helpline": "+1-800-TERRAIN"
            }
        }
    raise HTTPException(status_code=401, detail="Invalid email or password")

# 2. Registered Users Management
@app.get("/api/users")
async def get_users(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).order_by(User.status.desc(), User.id.asc()))
    users = result.scalars().all()
    user_list = []
    for u in users:
        contacts = []
        if u.emergency_contacts:
            try:
                contacts = json.loads(u.emergency_contacts)
            except Exception:
                contacts = []
        user_list.append({
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "phone": u.phone,
            "language": u.language,
            "status": u.status,
            "last_lat": u.last_lat,
            "last_lon": u.last_lon,
            "is_manager": u.is_manager,
            "emergency_contacts": contacts,
            "updated_at": u.updated_at.isoformat() if u.updated_at else None
        })
    return {"users": user_list, "total": len(user_list)}

# 3. Location Ping & Stationary Red Zone Auto-Detection
@app.post("/api/users/location")
async def update_location(req: LocationPingRequest, db: AsyncSession = Depends(get_db)):
    # Check if inside any high-danger / Red zones
    zone_res = await db.execute(select(GeoHazardZone))
    zones = zone_res.scalars().all()
    
    current_zone = None
    for z in zones:
        # Rough distance approximation in meters
        d_lat = (req.lat - z.lat) * 111000
        d_lon = (req.lon - z.lon) * 111000 * 0.98
        dist_m = (d_lat**2 + d_lon**2)**0.5
        if dist_m <= z.radius_m:
            current_zone = z
            break
            
    is_in_red_zone = current_zone and (current_zone.danger_level == "Extreme" or current_zone.risk_percentage >= 80)
    auto_alert_triggered = False

    # Update User if user_id provided
    if req.user_id:
        user_res = await db.execute(select(User).where(User.id == req.user_id))
        user = user_res.scalars().first()
        if user:
            user.last_lat = req.lat
            user.last_lon = req.lon
            # If stationary in Red Zone for >= 15 seconds, upgrade status to At-Risk / SOS
            if is_in_red_zone and req.stationary_duration_seconds >= 15:
                if user.status != "SOS Active":
                    user.status = "At-Risk"
                    auto_alert_triggered = True
                    # Broadcast warning to manager
                    await ws_manager.broadcast_manager({
                        "type": "stationary_red_zone_warning",
                        "user_id": user.id,
                        "user_name": user.name,
                        "lat": req.lat,
                        "lon": req.lon,
                        "zone_name": current_zone.name,
                        "message": f"User {user.name} is stationary inside Red Zone {current_zone.name} for >15s!"
                    })
            await db.commit()

    return {
        "status": "ok",
        "is_in_red_zone": bool(is_in_red_zone),
        "zone": {
            "name": current_zone.name,
            "danger_level": current_zone.danger_level,
            "risk_percentage": current_zone.risk_percentage,
            "safety_percentage": current_zone.safety_percentage
        } if current_zone else None,
        "auto_alert_triggered": auto_alert_triggered
    }

# 4. Emergency SOS Dispatch & Broadcast
@app.post("/api/sos")
async def trigger_sos(req: SOSRequest, db: AsyncSession = Depends(get_db)):
    # 1. Update user status in DB if user_id exists
    user_name = req.user_name
    contacts = req.emergency_contacts or []
    if req.user_id:
        user_res = await db.execute(select(User).where(User.id == req.user_id))
        user = user_res.scalars().first()
        if user:
            user.status = "SOS Active"
            user.last_lat = req.lat
            user.last_lon = req.lon
            user_name = user.name
            if user.emergency_contacts:
                try:
                    contacts = json.loads(user.emergency_contacts)
                except Exception:
                    pass

    # 2. Dispatch SMS alert via Twilio / Simulator
    sms_result = await dispatch_emergency_sms(
        user_name=user_name,
        lat=req.lat,
        lon=req.lon,
        message=req.message,
        phone=req.phone,
        emergency_contacts=contacts
    )

    # 3. Create Alert Log in DB
    alert_log = AlertLog(
        user_id=req.user_id,
        user_name=user_name,
        lat=req.lat,
        lon=req.lon,
        risk_level="EXTREME",
        message=req.message or "SOS Alert Pressed by User",
        status="ACTIVE",
        sent_sms=json.dumps([s["number"] for s in sms_result.get("sent", [])])
    )
    db.add(alert_log)
    await db.commit()
    await db.refresh(alert_log)

    # 4. Broadcast live SOS to all connected Managers and Alert listeners via WebSocket
    ws_payload = {
        "type": "sos_active",
        "alert_id": alert_log.id,
        "user_id": req.user_id,
        "user_name": user_name,
        "lat": req.lat,
        "lon": req.lon,
        "message": req.message,
        "phone": req.phone,
        "timestamp": alert_log.created_at.isoformat() if alert_log.created_at else datetime.utcnow().isoformat(),
        "status": "ACTIVE",
        "sms_dispatched": sms_result.get("sent", [])
    }
    await ws_manager.broadcast_manager(ws_payload)
    await ws_manager.broadcast_all(ws_payload)

    return {
        "status": "SOS_DISPATCHED",
        "alert_id": alert_log.id,
        "lat": req.lat,
        "lon": req.lon,
        "sms_details": sms_result,
        "survival_protocols": [
            "Move to higher ground diagonally (not directly uphill).",
            "Hold onto a sturdy tree trunk or bedrock outcropping.",
            "Cover head and neck with your arms or bag to protect against falling rocks.",
            "Stay away from river valleys, mud tracks, and low drainage channels.",
            "Rescue teams have been alerted with your exact GPS coordinates."
        ]
    }

# 5. Live Environmental Weather API
@app.get("/api/weather")
async def get_weather(lat: float = 11.4102, lon: float = 76.6950):
    weather_data = await get_realtime_weather(lat, lon)
    return weather_data

# 6. Geohazard Danger Zones
@app.get("/api/zones")
async def get_zones(db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(GeoHazardZone))
    zones = res.scalars().all()
    zone_list = []
    for z in zones:
        zone_list.append({
            "id": z.id,
            "name": z.name,
            "region": z.region,
            "lat": z.lat,
            "lon": z.lon,
            "radius_m": z.radius_m,
            "danger_level": z.danger_level,
            "risk_percentage": z.risk_percentage,
            "safety_percentage": z.safety_percentage,
            "soil_type": z.soil_type,
            "slope_deg": z.slope_deg,
            "rainfall_threshold_mm": z.rainfall_threshold_mm
        })
    return {"zones": zone_list, "total": len(zone_list)}

# 7. Interactive Physics Risk Calculation
@app.post("/api/zones/calculate-risk")
async def calculate_risk(req: CalculateRiskRequest):
    result = calculate_landslide_factor_of_safety(
        slope_deg=req.slope_deg,
        rainfall_mm_h=req.rainfall_mm_h,
        soil_saturation=req.soil_saturation or 70.0
    )
    return result

# 8. Alert Logs & Management
@app.get("/api/alerts")
async def get_alerts(db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(AlertLog).order_by(desc(AlertLog.created_at)).limit(50))
    alerts = res.scalars().all()
    out = []
    for a in alerts:
        out.append({
            "id": a.id,
            "user_id": a.user_id,
            "user_name": a.user_name,
            "lat": a.lat,
            "lon": a.lon,
            "risk_level": a.risk_level,
            "rainfall_mm_h": a.rainfall_mm_h,
            "message": a.message,
            "status": a.status,
            "created_at": a.created_at.isoformat() if a.created_at else None,
            "resolved_at": a.resolved_at.isoformat() if a.resolved_at else None
        })
    return {"alerts": out, "total": len(out)}

@app.post("/api/alerts/resolve")
async def resolve_alert(req: ResolveAlertRequest, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(AlertLog).where(AlertLog.id == req.alert_id))
    alert = res.scalars().first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    alert.status = "RESOLVED"
    alert.resolved_at = datetime.utcnow()
    
    # If attached to a user, restore user status to Safe
    if alert.user_id:
        user_res = await db.execute(select(User).where(User.id == alert.user_id))
        user = user_res.scalars().first()
        if user:
            user.status = "Safe"

    await db.commit()

    # Broadcast resolution to Manager WS
    await ws_manager.broadcast_manager({
        "type": "alert_resolved",
        "alert_id": alert.id,
        "status": "RESOLVED",
        "resolution_notes": req.resolution_notes
    })

    return {"status": "ok", "alert_id": alert.id, "alert_status": "RESOLVED"}

# ----------------- WebSocket Endpoints ----------------- #
@app.websocket("/ws/manager")
async def websocket_manager_endpoint(websocket: WebSocket):
    await ws_manager.connect_manager(websocket)
    try:
        # Send initial handshake welcome
        await websocket.send_json({
            "type": "connection_established",
            "message": "Connected to TerrainGuard Central Emergency WebSocket Channel",
            "timestamp": datetime.utcnow().isoformat()
        })
        while True:
            data = await websocket.receive_text()
            # Respond to ping
            if data == "ping":
                await websocket.send_json({"type": "pong"})
    except WebSocketDisconnect:
        ws_manager.disconnect_manager(websocket)

@app.websocket("/ws/alerts")
async def websocket_alerts_endpoint(websocket: WebSocket):
    await ws_manager.connect_alert(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect_alert(websocket)
