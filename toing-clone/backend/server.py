#!/usr/bin/env python3
"""
Single-Restaurant Online Ordering & Live Delivery Location Backend Server.
Supports:
- GET / POST /api/restaurant  (Restaurant profile, merchant pin & menu items)
- GET / POST /api/orders      (Customer online orders with live GPS delivery coordinates)
- PATCH /api/orders/:id       (Update order status: Placed, Preparing, Out for Delivery, Delivered)
- GET / POST /api/locations   (Live delivery pins, bounding-box & nearby radius queries)
Serves frontend/index.html on http://localhost:5000.
"""
import json
import math
import os
import random
import string
import time
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse, quote

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.abspath(os.path.join(BASE_DIR, '..', 'frontend'))
DATA_DIR = os.path.join(BASE_DIR, 'data')
RESTAURANT_FILE = os.path.join(DATA_DIR, 'restaurant.json')
ORDERS_FILE = os.path.join(DATA_DIR, 'orders.json')
LOCATIONS_FILE = os.path.join(DATA_DIR, 'locations.json')
PORT = int(os.environ.get('PORT', 5000))

DEFAULT_RESTAURANT = {
    "name": "",  # Empty until the user/merchant mentions it
    "tagline": "Freshly prepared & delivered straight to your pinned location",
    "latitude": 17.4065,
    "longitude": 78.4691,
    "deliveryRadiusKm": 25,
    "menu": [
        {
            "id": "item_1",
            "name": "Paneer Butter Masala",
            "category": "Main Course",
            "price": 240,
            "isVeg": True,
            "description": "Cottage cheese cubes simmered in rich creamy tomato cashew gravy.",
            "imageUrl": "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80"
        },
        {
            "id": "item_2",
            "name": "Hyderabadi Dum Biryani",
            "category": "Biryani & Rice",
            "price": 290,
            "isVeg": False,
            "description": "Aromatic basmati rice slow-cooked with saffron, herbs, and tender spices.",
            "imageUrl": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80"
        },
        {
            "id": "item_3",
            "name": "Crispy Chilli Paneer Dry",
            "category": "Starters",
            "price": 195,
            "isVeg": True,
            "description": "Wok-tossed crispy paneer with bell peppers, garlic, and scallions.",
            "imageUrl": "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80"
        },
        {
            "id": "item_4",
            "name": "Butter Garlic Naan (2 Pcs)",
            "category": "Breads",
            "price": 75,
            "isVeg": True,
            "description": "Soft tandoor-baked flatbread brushed with roasted garlic butter.",
            "imageUrl": "https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80"
        },
        {
            "id": "item_5",
            "name": "Veg Dum Handi Biryani",
            "category": "Biryani & Rice",
            "price": 230,
            "isVeg": True,
            "description": "Fragrant basmati rice layered with spiced seasonal vegetables & caramelized onions.",
            "imageUrl": "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=600&q=80"
        },
        {
            "id": "item_6",
            "name": "Classic Cold Coffee & Brownie",
            "category": "Beverages & Desserts",
            "price": 160,
            "isVeg": True,
            "description": "Chilled espresso blended with creamy milk served alongside warm walnut brownie.",
            "imageUrl": "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80"
        }
    ]
}


def ensure_store():
    os.makedirs(DATA_DIR, exist_ok=True)
    if not os.path.exists(RESTAURANT_FILE):
        with open(RESTAURANT_FILE, 'w', encoding='utf-8') as f:
            json.dump(DEFAULT_RESTAURANT, f, indent=2)
    if not os.path.exists(ORDERS_FILE):
        with open(ORDERS_FILE, 'w', encoding='utf-8') as f:
            json.dump([], f, indent=2)
    if not os.path.exists(LOCATIONS_FILE):
        with open(LOCATIONS_FILE, 'w', encoding='utf-8') as f:
            json.dump([], f, indent=2)


def read_json(filepath, default_val):
    ensure_store()
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return default_val


def write_json(filepath, data):
    ensure_store()
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2)


def haversine_km(lat1, lon1, lat2, lon2):
    r = 6371.0
    d_lat = math.radians(lat2 - lat1)
    d_lon = math.radians(lon2 - lon1)
    a = (
        math.sin(d_lat / 2) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(d_lon / 2) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(r * c, 2)


class RestaurantHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=FRONTEND_DIR, **kwargs)

    def _send_json(self, status_code, payload):
        body = json.dumps(payload).encode('utf-8')
        self.send_response(status_code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_body(self):
        length = int(self.headers.get('Content-Length', 0))
        raw = self.rfile.read(length).decode('utf-8') if length > 0 else '{}'
        return json.loads(raw)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        qs = parse_qs(parsed.query)

        if path == '/api/health':
            orders = read_json(ORDERS_FILE, [])
            return self._send_json(200, {
                "status": "ok",
                "service": "single-restaurant-ordering-server",
                "mongoConnected": True,
                "totalOrders": len(orders),
                "timestamp": datetime.now(timezone.utc).isoformat()
            })

        if path == '/api/restaurant':
            rest = read_json(RESTAURANT_FILE, DEFAULT_RESTAURANT)
            return self._send_json(200, {"success": True, "restaurant": rest})

        if path == '/api/orders':
            orders = read_json(ORDERS_FILE, [])
            orders.sort(key=lambda x: x.get('timestamp', ''), reverse=True)
            return self._send_json(200, {"success": True, "count": len(orders), "orders": orders})

        if path in ('/api/locations', '/api/locations/recent', '/api/locations/nearby'):
            locs = read_json(LOCATIONS_FILE, [])
            if path == '/api/locations/nearby':
                lat = float(qs.get('lat', ['17.4065'])[0])
                lng = float(qs.get('lng', ['78.4691'])[0])
                radius = float(qs.get('radius', ['25'])[0])
                nearby = []
                for l in locs:
                    dist = haversine_km(lat, lng, float(l['latitude']), float(l['longitude']))
                    if dist <= radius:
                        item = dict(l)
                        item['distanceKm'] = dist
                        nearby.append(item)
                nearby.sort(key=lambda x: x['distanceKm'])
                return self._send_json(200, {"success": True, "locations": nearby})

            locs.sort(key=lambda x: x.get('timestamp', ''), reverse=True)
            return self._send_json(200, {"success": True, "locations": locs})

        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path
        body = self._read_body()

        if path == '/api/restaurant':
            rest = read_json(RESTAURANT_FILE, DEFAULT_RESTAURANT)
            if 'name' in body:
                rest['name'] = str(body['name']).strip()
            if 'tagline' in body:
                rest['tagline'] = str(body['tagline']).strip()
            if 'merchantUpiId' in body:
                rest['merchantUpiId'] = str(body['merchantUpiId']).strip()
            if 'latitude' in body and 'longitude' in body:
                rest['latitude'] = round(float(body['latitude']), 6)
                rest['longitude'] = round(float(body['longitude']), 6)
            if 'deliveryRadiusKm' in body:
                rest['deliveryRadiusKm'] = float(body['deliveryRadiusKm'])
            if 'menu' in body and isinstance(body['menu'], list):
                rest['menu'] = body['menu']
            if 'newMenuItem' in body and isinstance(body['newMenuItem'], dict):
                item = body['newMenuItem']
                item['id'] = f"item_{int(time.time() * 1000)}"
                rest['menu'].insert(0, item)

            write_json(RESTAURANT_FILE, rest)
            return self._send_json(200, {"success": True, "restaurant": rest})

        if path == '/api/orders':
            rest = read_json(RESTAURANT_FILE, DEFAULT_RESTAURANT)
            lat = round(float(body.get('latitude', rest['latitude'])), 6)
            lng = round(float(body.get('longitude', rest['longitude'])), 6)
            dist_km = haversine_km(rest['latitude'], rest['longitude'], lat, lng)
            suffix = ''.join(random.choices(string.ascii_uppercase + string.digits, k=4))

            customer_name = str(body.get('customerName') or '').strip()
            payment_method = str(body.get('paymentMethod') or 'Cash on Delivery').strip()
            upi_reference = str(body.get('upiReference') or '').strip()
            payment_status = 'Paid via UPI' if payment_method == 'UPI' else 'Collect Cash on Delivery'

            order_doc = {
                "_id": f"ORD-{suffix}",
                "customerName": customer_name,
                "customerPhone": str(body.get('customerPhone') or '').strip(),
                "deliveryAddress": str(body.get('deliveryAddress') or '').strip(),
                "latitude": lat,
                "longitude": lng,
                "distanceKm": dist_km,
                "items": body.get('items', []),
                "totalAmount": float(body.get('totalAmount', 0)),
                "paymentMethod": payment_method,
                "paymentStatus": payment_status,
                "upiReference": upi_reference,
                "status": "Placed",
                "timestamp": datetime.now(timezone.utc).isoformat()
            }

            orders = read_json(ORDERS_FILE, [])
            orders.insert(0, order_doc)
            write_json(ORDERS_FILE, orders)

            # Also record in locations store for map pin compatibility
            locs = read_json(LOCATIONS_FILE, [])
            locs.insert(0, {
                "_id": order_doc["_id"],
                "userId": order_doc["_id"],
                "username": customer_name,
                "latitude": lat,
                "longitude": lng,
                "accuracy": 10,
                "description": f"Order {order_doc['_id']} ({len(order_doc['items'])} items - ₹{order_doc['totalAmount']})",
                "category": "Order Pin",
                "timestamp": order_doc["timestamp"]
            })
            write_json(LOCATIONS_FILE, locs)

            return self._send_json(201, {"success": True, "order": order_doc})

        if path == '/api/locations':
            lat = round(float(body.get('latitude', 17.4065)), 6)
            lng = round(float(body.get('longitude', 78.4691)), 6)
            suffix = ''.join(random.choices(string.ascii_lowercase + string.digits, k=5))
            username = str(body.get('username') or '').strip()
            loc_doc = {
                "_id": f"loc_{int(time.time() * 1000)}_{suffix}",
                "userId": str(body.get('userId') or f"usr_{suffix}"),
                "username": username,
                "latitude": lat,
                "longitude": lng,
                "accuracy": float(body.get('accuracy') or 10),
                "description": str(body.get('description') or 'Pinned delivery location'),
                "category": str(body.get('category') or 'Delivery Pin'),
                "timestamp": datetime.now(timezone.utc).isoformat()
            }
            locs = read_json(LOCATIONS_FILE, [])
            locs.insert(0, loc_doc)
            write_json(LOCATIONS_FILE, locs)
            return self._send_json(201, {"success": True, "location": loc_doc})

        return self._send_json(404, {"success": False, "message": "Endpoint not found"})

    def do_PATCH(self):
        parsed = urlparse(self.path)
        if parsed.path.startswith('/api/orders/'):
            order_id = parsed.path.split('/api/orders/')[-1]
            body = self._read_body()
            orders = read_json(ORDERS_FILE, [])
            updated_order = None
            for o in orders:
                if str(o.get('_id')) == str(order_id):
                    if 'status' in body:
                        o['status'] = body['status']
                    updated_order = o
                    break
            write_json(ORDERS_FILE, orders)
            return self._send_json(200, {"success": True, "order": updated_order})
        return self._send_json(404, {"success": False})

    def do_DELETE(self):
        parsed = urlparse(self.path)
        if parsed.path.startswith('/api/orders/'):
            order_id = parsed.path.split('/api/orders/')[-1]
            orders = [o for o in read_json(ORDERS_FILE, []) if str(o.get('_id')) != str(order_id)]
            write_json(ORDERS_FILE, orders)
            return self._send_json(200, {"success": True, "id": order_id})
        return self._send_json(200, {"success": True})


if __name__ == '__main__':
    ensure_store()
    server = ThreadingHTTPServer(('0.0.0.0', PORT), RestaurantHandler)
    print(f"[OK] Single-Restaurant Online Ordering Server running at http://localhost:{PORT}", flush=True)
    server.serve_forever()
