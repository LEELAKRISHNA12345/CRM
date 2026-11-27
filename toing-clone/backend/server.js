require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/toing_clone';

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(bodyParser.json({ limit: '5mb' }));
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static frontend files if accessed directly via backend port
const frontendDir = path.join(__dirname, '..', 'frontend');
if (fs.existsSync(frontendDir)) {
  app.use(express.static(frontendDir));
}

// ==========================================
// Mongoose Location Schema & Model
// ==========================================
const locationSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  username: {
    type: String,
    default: 'Anonymous Explorer',
    trim: true
  },
  avatar: {
    type: String,
    default: ''
  },
  latitude: {
    type: Number,
    required: true,
    min: -90,
    max: 90
  },
  longitude: {
    type: Number,
    required: true,
    min: -180,
    max: 180
  },
  accuracy: {
    type: Number,
    default: 15
  },
  description: {
    type: String,
    default: 'Pinned a live location on Toing',
    trim: true,
    maxlength: 500
  },
  category: {
    type: String,
    enum: ['Live Pin', 'Hangout', 'Food & Cafe', 'Event', 'Scenic Spot', 'Alert'],
    default: 'Live Pin'
  },
  imageUrl: {
    type: String,
    default: ''
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Geo-spatial bounding box and feed indexes
locationSchema.index({ latitude: 1, longitude: 1 });
locationSchema.index({ timestamp: -1 });

const Location = mongoose.model('Location', locationSchema);

// ==========================================
// Database Connection & Smart Fallback Store
// ==========================================
let isMongoConnected = false;
const dataDir = path.join(__dirname, 'data');
const fallbackFile = path.join(dataDir, 'locations.json');

const SEED_LOCATIONS = [
  {
    _id: 'loc_seed_1',
    userId: 'usr_arjun_91',
    username: 'Arjun Mehta',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Arjun',
    latitude: 17.3850,
    longitude: 78.4867,
    accuracy: 12,
    description: 'Evening chai & street photography near Charminar! Traffic is light right now.',
    category: 'Food & Cafe',
    imageUrl: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=600&q=80',
    timestamp: new Date(Date.now() - 1000 * 60 * 8).toISOString()
  },
  {
    _id: 'loc_seed_2',
    userId: 'usr_sara_22',
    username: 'Sara Jenkins',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sara',
    latitude: 17.4239,
    longitude: 78.4738,
    accuracy: 8,
    description: 'Sunset breeze at Hussain Sagar Lake promenade. Great spot for a walk!',
    category: 'Scenic Spot',
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
    timestamp: new Date(Date.now() - 1000 * 60 * 24).toISOString()
  },
  {
    _id: 'loc_seed_3',
    userId: 'usr_dev_07',
    username: 'Rohan Verma',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rohan',
    latitude: 17.4435,
    longitude: 78.3772,
    accuracy: 15,
    description: 'Late afternoon tech meetup & coworking session at HITEC City.',
    category: 'Event',
    imageUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=600&q=80',
    timestamp: new Date(Date.now() - 1000 * 60 * 42).toISOString()
  },
  {
    _id: 'loc_seed_4',
    userId: 'usr_maya_19',
    username: 'Maya Lin',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Maya',
    latitude: 17.4156,
    longitude: 78.4347,
    accuracy: 10,
    description: 'Found an amazing specialty pour-over coffee roastery in Banjara Hills.',
    category: 'Food & Cafe',
    imageUrl: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=600&q=80',
    timestamp: new Date(Date.now() - 1000 * 60 * 65).toISOString()
  },
  {
    _id: 'loc_seed_5',
    userId: 'usr_liam_88',
    username: 'Liam O\'Connor',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Liam',
    latitude: 40.7580,
    longitude: -73.9855,
    accuracy: 6,
    description: 'Live street music performance happening right now in Times Square!',
    category: 'Event',
    imageUrl: 'https://images.unsplash.com/photo-1534430480872-3498386e7856?auto=format&fit=crop&w=600&q=80',
    timestamp: new Date(Date.now() - 1000 * 60 * 95).toISOString()
  },
  {
    _id: 'loc_seed_6',
    userId: 'usr_elena_44',
    username: 'Elena Rostova',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Elena',
    latitude: 51.5074,
    longitude: -0.1278,
    accuracy: 9,
    description: 'Clear skies over central London today. Sharing my live check-in.',
    category: 'Hangout',
    imageUrl: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=600&q=80',
    timestamp: new Date(Date.now() - 1000 * 60 * 140).toISOString()
  }
];

function ensureFallbackStore() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(fallbackFile)) {
    fs.writeFileSync(fallbackFile, JSON.stringify(SEED_LOCATIONS, null, 2), 'utf8');
  }
}

function readFallbackLocations() {
  ensureFallbackStore();
  try {
    const raw = fs.readFileSync(fallbackFile, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    return [...SEED_LOCATIONS];
  }
}

function writeFallbackLocations(locations) {
  ensureFallbackStore();
  fs.writeFileSync(fallbackFile, JSON.stringify(locations, null, 2), 'utf8');
}

async function connectDatabase() {
  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 4000
    });
    isMongoConnected = true;
    console.log(`[MongoDB] Connected successfully to ${MONGODB_URI}`);

    // Seed initial locations if database is empty
    const count = await Location.countDocuments();
    if (count === 0) {
      const seedDocs = SEED_LOCATIONS.map(({ _id, ...rest }) => rest);
      await Location.insertMany(seedDocs);
      console.log(`[MongoDB] Seeded ${seedDocs.length} initial live locations`);
    }
  } catch (error) {
    isMongoConnected = false;
    ensureFallbackStore();
    console.warn(`[Database] MongoDB not reachable (${error.message}).`);
    console.warn(`[Database] Running with persistent local JSON store at ${fallbackFile}`);
  }
}

// ==========================================
// Helper: Haversine Distance (in km)
// ==========================================
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's mean radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

// ==========================================
// API Routes
// ==========================================

/**
 * 1. Health Check
 * GET /api/health
 */
app.get('/api/health', async (req, res) => {
  try {
    const totalLocations = isMongoConnected
      ? await Location.countDocuments()
      : readFallbackLocations().length;

    res.status(200).json({
      status: 'ok',
      service: 'toing-clone-backend',
      database: isMongoConnected ? 'mongodb' : 'json-persistent-fallback',
      mongoConnected: isMongoConnected,
      totalLocations,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

/**
 * 2. Get Locations (Supports Bounding Box, Category, Search)
 * GET /api/locations?minLat=&maxLat=&minLng=&maxLng=&category=&search=&limit=
 */
app.get('/api/locations', async (req, res) => {
  try {
    const {
      minLat,
      maxLat,
      minLng,
      maxLng,
      category,
      search,
      limit = 200
    } = req.query;

    const parsedLimit = Math.min(Math.max(parseInt(limit, 10) || 200, 1), 1000);
    const hasBounds =
      minLat !== undefined &&
      maxLat !== undefined &&
      minLng !== undefined &&
      maxLng !== undefined;

    if (isMongoConnected) {
      const query = {};
      if (hasBounds) {
        query.latitude = {
          $gte: parseFloat(minLat),
          $lte: parseFloat(maxLat)
        };
        query.longitude = {
          $gte: parseFloat(minLng),
          $lte: parseFloat(maxLng)
        };
      }
      if (category && category !== 'all') {
        query.category = category;
      }
      if (search && search.trim()) {
        const regex = new RegExp(search.trim(), 'i');
        query.$or = [
          { description: regex },
          { username: regex },
          { userId: regex },
          { category: regex }
        ];
      }

      const locations = await Location.find(query)
        .sort({ timestamp: -1 })
        .limit(parsedLimit)
        .lean();

      return res.json({
        success: true,
        count: locations.length,
        boundsApplied: hasBounds,
        locations
      });
    }

    // Fallback JSON Store Query
    let locations = readFallbackLocations();
    if (hasBounds) {
      const nMinLat = parseFloat(minLat);
      const nMaxLat = parseFloat(maxLat);
      const nMinLng = parseFloat(minLng);
      const nMaxLng = parseFloat(maxLng);
      locations = locations.filter(
        (loc) =>
          loc.latitude >= nMinLat &&
          loc.latitude <= nMaxLat &&
          loc.longitude >= nMinLng &&
          loc.longitude <= nMaxLng
      );
    }
    if (category && category !== 'all') {
      locations = locations.filter((loc) => loc.category === category);
    }
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      locations = locations.filter(
        (loc) =>
          (loc.description && loc.description.toLowerCase().includes(q)) ||
          (loc.username && loc.username.toLowerCase().includes(q)) ||
          (loc.userId && loc.userId.toLowerCase().includes(q)) ||
          (loc.category && loc.category.toLowerCase().includes(q))
      );
    }

    locations.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    locations = locations.slice(0, parsedLimit);

    res.json({
      success: true,
      count: locations.length,
      boundsApplied: hasBounds,
      locations
    });
  } catch (error) {
    console.error('[GET /api/locations] Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve locations',
      error: error.message
    });
  }
});

/**
 * 3. Share Live Location
 * POST /api/locations
 */
app.post('/api/locations', async (req, res) => {
  try {
    const {
      userId,
      username,
      avatar,
      latitude,
      longitude,
      accuracy,
      description,
      category,
      imageUrl
    } = req.body;

    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return res.status(400).json({
        success: false,
        message: 'Valid numeric latitude and longitude are required.'
      });
    }

    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({
        success: false,
        message: 'Coordinates out of bounds (lat: -90..90, lng: -180..180).'
      });
    }

    const cleanUserId = (userId || `usr_${Math.random().toString(36).substring(2, 8)}`).trim();
    const cleanUsername = (username || '').trim();
    const resolvedAvatar =
      avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(cleanUsername || cleanUserId)}`;

    const payload = {
      userId: cleanUserId,
      username: cleanUsername,
      avatar: resolvedAvatar,
      latitude: Number(lat.toFixed(6)),
      longitude: Number(lng.toFixed(6)),
      accuracy: Number(parseFloat(accuracy) || 12),
      description: (description || 'Shared a live location on the map').trim(),
      category: category || 'Live Pin',
      imageUrl: (imageUrl || '').trim(),
      timestamp: new Date()
    };

    if (isMongoConnected) {
      const created = await Location.create(payload);
      return res.status(201).json({
        success: true,
        message: 'Live location shared successfully',
        location: created
      });
    }

    // Fallback JSON Store Save
    const locations = readFallbackLocations();
    const newDoc = {
      _id: `loc_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      ...payload,
      timestamp: payload.timestamp.toISOString()
    };
    locations.unshift(newDoc);
    writeFallbackLocations(locations);

    res.status(201).json({
      success: true,
      message: 'Live location shared successfully',
      location: newDoc
    });
  } catch (error) {
    console.error('[POST /api/locations] Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save location',
      error: error.message
    });
  }
});

/**
 * 4. Get Recent Locations Feed
 * GET /api/locations/recent?limit=25
 */
app.get('/api/locations/recent', async (req, res) => {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 25, 1), 100);

    if (isMongoConnected) {
      const locations = await Location.find()
        .sort({ timestamp: -1 })
        .limit(limit)
        .lean();

      return res.json({
        success: true,
        count: locations.length,
        locations
      });
    }

    const locations = readFallbackLocations()
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);

    res.json({
      success: true,
      count: locations.length,
      locations
    });
  } catch (error) {
    console.error('[GET /api/locations/recent] Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load recent locations',
      error: error.message
    });
  }
});

/**
 * 5. Get Nearby Locations by Coordinates & Radius (in km)
 * GET /api/locations/nearby?lat=17.385&lng=78.4867&radius=15
 */
app.get('/api/locations/nearby', async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat ?? req.query.latitude);
    const lng = parseFloat(req.query.lng ?? req.query.longitude);
    const radiusKm = Math.max(parseFloat(req.query.radius) || 15, 0.1);

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return res.status(400).json({
        success: false,
        message: 'Query parameters lat and lng are required.'
      });
    }

    // Approximate degree deltas for bounding-box pre-filter
    const latDelta = radiusKm / 111.32;
    const lngDelta = radiusKm / (111.32 * Math.max(Math.cos((lat * Math.PI) / 180), 0.01));

    const minLat = lat - latDelta;
    const maxLat = lat + latDelta;
    const minLng = lng - lngDelta;
    const maxLng = lng + lngDelta;

    let candidates = [];
    if (isMongoConnected) {
      candidates = await Location.find({
        latitude: { $gte: minLat, $lte: maxLat },
        longitude: { $gte: minLng, $lte: maxLng }
      }).lean();
    } else {
      candidates = readFallbackLocations().filter(
        (loc) =>
          loc.latitude >= minLat &&
          loc.latitude <= maxLat &&
          loc.longitude >= minLng &&
          loc.longitude <= maxLng
      );
    }

    // Exact Haversine filter & distance enrichment
    const nearbyLocations = candidates
      .map((loc) => {
        const distanceKm = calculateDistanceKm(lat, lng, loc.latitude, loc.longitude);
        return { ...loc, distanceKm };
      })
      .filter((loc) => loc.distanceKm <= radiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm);

    res.json({
      success: true,
      center: { latitude: lat, longitude: lng },
      radiusKm,
      count: nearbyLocations.length,
      locations: nearbyLocations
    });
  } catch (error) {
    console.error('[GET /api/locations/nearby] Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to query nearby locations',
      error: error.message
    });
  }
});

/**
 * 6. Delete Location Pin
 * DELETE /api/locations/:id
 */
app.delete('/api/locations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (isMongoConnected && mongoose.Types.ObjectId.isValid(id)) {
      const deleted = await Location.findByIdAndDelete(id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Location not found' });
      }
      return res.json({ success: true, message: 'Location removed', id });
    }

    const locations = readFallbackLocations();
    const filtered = locations.filter((loc) => String(loc._id) !== String(id));
    if (filtered.length === locations.length) {
      return res.status(404).json({ success: false, message: 'Location not found' });
    }
    writeFallbackLocations(filtered);
    res.json({ success: true, message: 'Location removed', id });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Start Server
connectDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`=================================================`);
    console.log(`🚀 Toing Clone Server running on http://localhost:${PORT}`);
    console.log(`📍 API Endpoints:`);
    console.log(`   GET    http://localhost:${PORT}/api/health`);
    console.log(`   GET    http://localhost:${PORT}/api/locations`);
    console.log(`   POST   http://localhost:${PORT}/api/locations`);
    console.log(`   GET    http://localhost:${PORT}/api/locations/recent`);
    console.log(`   GET    http://localhost:${PORT}/api/locations/nearby`);
    console.log(`=================================================`);
  });
});
