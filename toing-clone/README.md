# Toing Clone — Live Location Sharing & Geo-Discovery Platform

A full-stack **Toing clone** featuring an interactive **Leaflet.js + OpenStreetMap** web interface, **Node.js + Express** REST API, **MongoDB (Mongoose)** spatial persistence, and an intelligent offline-capable persistent fallback store.

---

## Project Structure

```text
toing-clone/
├── backend/
│   ├── server.js          # Node.js/Express API server + Mongoose schema & geo-queries
│   ├── package.json       # Backend dependencies (express, mongoose, body-parser, cors, dotenv)
│   ├── .env.example       # Environment configuration template
│   └── .env               # Default local environment variables
├── frontend/
│   ├── index.html         # Complete interactive map UI (Leaflet.js + OpenStreetMap + Nominatim)
│   └── package.json       # Frontend package config (leaflet, live-server)
└── README.md              # Full setup and running instructions
```

---

## Key Features

### 1. Live Location Sharing
- **Auto-Save on Map Click**: Click anywhere on the interactive map to drop an animated marker and automatically save the coordinates to the database.
- **Share My Live GPS**: One-click device geolocation (`navigator.geolocation`) with accuracy radius (`±m`) and automatic fly-to animation.
- **Rich Pin Metadata**: Customize your display name, category (`Live Pin`, `Hangout`, `Food & Cafe`, `Event`, `Scenic Spot`, `Alert`), description, and optional image URL.

### 2. Spatial Search & Discovery
- **Load Nearby (Radius Search)**: Adjustable radius slider (`1 km` – `100 km`) with a live geodesic circle overlay on the map and server-side Haversine distance calculation.
- **Load View Area (Bounding Box)**: Fetch all locations within the current visible map viewport (`minLat`, `maxLat`, `minLng`, `maxLng`).
- **Global Place Search**: Geocodes any city, landmark, or street address via **OpenStreetMap Nominatim** and flies smoothly to the destination.
- **Map Tile Switcher**: Switch instantly between **Standard OpenStreetMap**, **Carto Dark Matter**, and **Esri World Satellite** imagery.

### 3. Resilient Hybrid Database Architecture
- **Primary**: Connects to **MongoDB** via **Mongoose** (`MONGODB_URI`).
- **Backend Fallback**: If `mongod` is not running locally, `server.js` automatically persists data to `backend/data/locations.json` so all API endpoints work out-of-the-box.
- **Frontend Direct-Open Mode**: If `frontend/index.html` is opened directly in a browser (`file://`) without the backend server running, it seamlessly persists all pins and spatial queries in `localStorage`.

---

## Backend API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check & database connection mode (`mongodb` or `json-persistent-fallback`) |
| `GET` | `/api/locations` | Get locations (supports `?minLat=&maxLat=&minLng=&maxLng=&category=&search=`) |
| `POST` | `/api/locations` | Share and persist a new live location |
| `GET` | `/api/locations/recent` | Get most recent shared locations feed (`?limit=25`) |
| `GET` | `/api/locations/nearby` | Get nearby locations sorted by distance (`?lat=&lng=&radius=`) |
| `DELETE` | `/api/locations/:id` | Delete a shared location pin by ID |

---

## How to Run

### 1. Backend
```bash
cd toing-clone/backend
npm install          # Install dependencies
cp .env.example .env # Create .env with your MongoDB URI (already pre-created)
mongod               # Start MongoDB (or use MongoDB Atlas; auto-falls back to JSON if offline)
npm run dev          # Start server on http://localhost:5000
```

### 2. Frontend
```bash
# Option A - Open directly in browser (works immediately even without Node/MongoDB):
open toing-clone/frontend/index.html

# Option B - Use live-server:
cd toing-clone/frontend
npm install
npm start            # Runs on http://localhost:5500
```
