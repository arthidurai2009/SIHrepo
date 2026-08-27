from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, func, Text
from .db import Base

class User(Base):
    __tablename__ = 'users'
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(120), unique=True, index=True, nullable=True)
    phone = Column(String(30), nullable=True)
    language = Column(String(10), default='en') # 'en', 'ta', 'hi', 'es', 'ml'
    status = Column(String(20), default='Safe') # 'Safe', 'At-Risk', 'SOS Active'
    last_lat = Column(Float, nullable=True)
    last_lon = Column(Float, nullable=True)
    emergency_contacts = Column(Text, nullable=True) # JSON string of contacts
    is_manager = Column(Boolean, default=False)
    password_hash = Column(String(200), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())

class AlertLog(Base):
    __tablename__ = 'alert_logs'
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=True)
    user_name = Column(String(100), nullable=True)
    lat = Column(Float, nullable=False)
    lon = Column(Float, nullable=False)
    risk_level = Column(String(20), default='HIGH') # 'MODERATE', 'HIGH', 'EXTREME'
    rainfall_mm_h = Column(Float, default=0.0)
    slope_angle = Column(Float, default=0.0)
    message = Column(Text, nullable=False)
    status = Column(String(20), default='ACTIVE') # 'ACTIVE', 'DISPATCHED', 'RESOLVED'
    sent_sms = Column(Text, nullable=True) # JSON list of recipient phone numbers
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    resolved_at = Column(DateTime(timezone=True), nullable=True)

class GeoHazardZone(Base):
    __tablename__ = 'geohazard_zones'
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    region = Column(String(100), default='Western Ghats')
    lat = Column(Float, nullable=False)
    lon = Column(Float, nullable=False)
    radius_m = Column(Float, default=250.0)
    danger_level = Column(String(20), default='High') # 'Extreme', 'High', 'Moderate', 'Safe'
    risk_percentage = Column(Float, default=75.0)
    safety_percentage = Column(Float, default=25.0)
    soil_type = Column(String(50), default='Laterite / Clay Loam')
    slope_deg = Column(Float, default=38.0)
    rainfall_threshold_mm = Column(Float, default=45.0)

