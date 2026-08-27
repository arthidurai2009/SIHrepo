# TerrainGuard — Landslide Early Warning & Emergency Response Platform

**TerrainGuard** is a responsive, life-saving web application engineered for real-time environmental telemetry monitoring, geohazard risk visualization, automated emergency communications (SMS & WebSockets), multilingual safety voice guidance, and offline crisis survival instructions.

---

## 🌟 Key Features & Requirements

### 1. Live Weather Dashboard (`/`)
- **Real-Time Environmental Telemetry**: Captures GPS geolocation to fetch live surface temperature, rainfall intensity ($\text{mm/h}$), relative humidity, wind speed, and atmospheric pressure via OpenWeatherMap API with high-realism terrain simulation fallback.
- **Critical Threshold Triggers**: Highlights an immediate high-contrast pulsating **"Heavy Rainfall Alert"** banner when precipitation exceeds $50\text{ mm/h}$.
- **Interactive Preset Selector**: Switch between monitored mountain sectors (Nilgiris Coonoor, Wayanad Meppadi, Shimla Ridge, Ooty Safe Basin).

### 2. Interactive Risk Map (`/danger`)
- **Geohazard Risk Gradient**: Color-coded Leaflet.js map layers:
  - 🔴 **Extreme Danger** ($\ge 80\%$ Risk)
  - 🟠 **High Risk** ($60\% - 79\%$)
  - 🟡 **Moderate Risk** ($40\% - 59\%$)
  - 🟢 **Safe Zone** ($< 40\%$)
- **Instant Risk & Safety Metrics**: Clicking any hazard zone or point calculates **Landslide Probability %**, **Safety Index %**, Slope Gradient ($\beta$), and recommended evacuation routes.
- **Stationary Red-Zone Detection**: Automatically warns users if stationary inside extreme danger sectors.

### 3. Emergency SOS & Automated Alerts
- **Prominent Panic SOS Button**: High-contrast, accessible, largest interactive element on crisis pages with a 3-second safety countdown to prevent accidental triggers.
- **Live Coordinates Relay**: Transmits user GPS coordinates and Google Maps location links via Twilio SMS directly to the General Manager and emergency contacts.
- **Automatic Survival Protocol Popup**: Instantly delivers actionable survival instructions upon dispatch.

### 4. General Manager Control Panel (`/manager` & `/login`)
- **Dedicated Authentication**: Secure manager login portal (`manager@terrainguard.org` / `admin123`).
- **Real-Time Citizen Tracking**: Live table of all registered citizens with status indicators (**Safe** [Green], **At-Risk** [Amber], **SOS Active** [Flashing Crimson]).
- **Live WebSocket Feed**: Bi-directional real-time alert feed without requiring page refreshes, complete with audio chime and voice notification.
- **Emergency Rescue Dispatch**: One-click dispatch confirmation and alert resolution tools.
- **Central Helpline**: Prominently displayed 24/7 hotline (`+1-800-TERRAIN` / `112`).

### 5. Multilingual Voice Alerts (TTS)
- **Web Speech API Engine**: Dynamically synthesizes native voice warnings in:
  - **Tamil (தமிழ்)**: *"எச்சரிக்கை! தீவிர நிலச்சரிவு மற்றும் கனமழை அபாயம்..."*
  - **Hindi (हिन्दी)**: *"सावधान! अत्यधिक वर्षा और भूस्खलन का गंभीर खतरा है..."*
  - **Malayalam (മലയാളം)**: *"മുന്നറിയിപ്പ്! കനത്ത മഴയും മണ്ണിടിച്ചിൽ സാധ്യതയും..."*
  - **Spanish (Español)**: *"¡Alerta Extrema de Deslizamiento! Evacúe inmediatamente..."*
  - **English**: *"Emergency Warning: Heavy rainfall and severe landslide danger detected..."*
- Dynamic language switcher with instant playback and waveform equalizer.

### 6. Prevention & Survival Knowledge Base (`/knowledge`, `/prevention`, `/survival`)
- **Prevention Tab**: Bio-engineering (deep-rooted Vetiver/Bamboo planting), contour drainage ditches, slope surcharge avoidance, and tension crack surveillance.
- **Survival Tab**: Immediate "If Caught" split-second maneuvers (diagonal escape, head/neck shielding, anchoring to mature trunks, breathing air pocket preservation).
- **100% Offline Capability**: Service Worker (`public/sw.js`) caches all safety guides and styling locally so users in remote mountain areas can access survival instructions without cellular data.

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: Next.js 13 (TypeScript), React 18, Tailwind CSS, Leaflet.js, React-Leaflet, Lucide Icons, Web Speech API, Service Workers.
- **Backend**: FastAPI (Python 3.12+), SQLAlchemy (Async), SQLite/PostgreSQL, WebSockets, Pydantic, Twilio SDK, HTTPX.
- **Database**: Seeded automatically on startup with registered citizens, monitored hazard sectors, and manager credentials.

---

## 🚀 Quick Start Guide

### 1. Backend Setup
```bash
cd backend
python -m venv .venv
# On Windows:
.\.venv\Scripts\pip.exe install -r requirements.txt
# Run FastAPI server:
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```
API runs at: `http://localhost:8000` (Swagger docs at `http://localhost:8000/docs`)

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Web application runs at: `http://localhost:3000`

---

## 🔒 Manager Demo Credentials
- **URL**: `http://localhost:3000/login` or `/manager`
- **Email**: `manager@terrainguard.org`
- **Password**: `admin123`
- **Helpline**: `+1-800-TERRAIN (837-7246)`
