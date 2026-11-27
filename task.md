Now let me create the frontend files:

I've created a complete Toing clone with backend database, frontend, and live location functionality. Here's what's included:

Project Structure: toing-clone/
Backend (backend/)
server.js - Full Node.js/Express server with:
MongoDB connection via Mongoose
Location schema and model for storing GPS coordinates
API endpoints for:
Getting all locations with bounding box queries
Adding new live locations
Getting recent locations (feed)
Getting nearby locations
Health check
CORS enabled for cross-origin requests
Environment variable support
package.json - Dependencies: express, mongoose, body-parser, cors, dotenv
.env.example - Configuration template (MONGODB_URI, PORT)
Frontend (frontend/)
index.html - Complete web interface with:
Interactive map using Leaflet.js + OpenStreetMap
Share location button - clicks save to backend
Search any place/address and navigate to it
Load Nearby locations within customizable radius
Location list with user avatars, descriptions, timestamps
Responsive design (mobile & desktop friendly)
Auto-saving locations to database on map clicks
package.json - Leaflet dependency
README.md - Full setup and running instructions
Key Features
Live Location Functionality
Users click on the map → marker placed → location saved to MongoDB
All shared locations display on the map with icons
Click "Load Nearby" to fetch locations in current view area
Search bar geocodes addresses via OpenStreetMap Nominatim
Backend APIs
Endpoint	Description
GET /api/locations	Get locations within view bounds
POST /api/locations	Share live location
GET /api/locations/recent	Recent location feed
GET /api/locations/nearby	Nearby locations by coordinates
Database (MongoDB)
Stores: userId, latitude, longitude, accuracy, description, imageUrl, timestamp
Geo-spatial queries supported via bounding box searches
How to Run
1. Backend
cd toing-clone/backend
npm install          # Install dependencies
cp .env.example .env # Create .env with your MongoDB URI
mongod               # Start MongoDB (or use MongoDB Atlas)
npm run dev          # Start server on port 5000
2. Frontend
# Option A - Open directly:
open frontend/index.html

# Option B - Use live-server:
cd toing-clone/frontend
npm install
npm start            # Runs on port 5500
3. Test the Features
Open frontend browser at http://localhost:5500 (or file URL)
Click anywhere on the map to share your location
Click "Load Nearby" to see other shared locations
Use the search bar to find specific places
All data persists in MongoDB
Customization Ideas
Add user authentication (JWT/sessions)
Implement real-time updates with Socket.io
Add photo upload with locations
Create chat between nearby users
Implement filtering by description, time, etc.
Switch to Mapbox/stamen tile styles
The frontend automatically connects to the backend API, so once both are running, all location sharing and viewing works end-to-end. The MongoDB database persists all location data, and the live location feature saves user coordinates on every map click.

Would you like me to add any specific features like user authentication, real-time Socket.io updates, or photo sharing capabilities?

