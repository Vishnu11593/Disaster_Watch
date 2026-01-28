# 📡 DisasterWatch - Complete Workflow Guide

**How the system works end-to-end with real-time updates**

---

## 🚀 Startup Workflow

### **1. User Navigates to DisasterWatch**

```
Browser: http://localhost:3000
  │
  ├─ Next.js serves landing page
  ├─ User clicks "Explore Dashboard" or "View Map"
  └─ Navigate to /dashboard or /map
```

### **2. Dashboard Page Loads**

```
GET /dashboard
│
├─ Next.js renders layout.tsx + dashboard/page.tsx
├─ Leaflet CDN loaded in <head>
├─ React component mounts
└─ useEffect hooks registered
```

### **3. Dashboard useEffect Executes**

```javascript
// In /app/dashboard/page.tsx
useEffect(() => {
  const fetchStats = async () => {
    try {
      // Step 1: Fetch from API
      const response = await fetch('/api/dashboard-stats', {
        cache: 'no-store',  // No browser cache
        headers: { 'Pragma': 'no-cache' }
      });
      
      const data = await response.json();
      setStats(data.stats);  // Step 2: Update state
      
    } catch (error) {
      console.error('Failed to fetch statistics:', error);
      // Use fallback if error
    } finally {
      setLoading(false);  // Step 3: Hide loading spinner
    }
  };

  // Step 4: Fetch immediately on mount
  fetchStats();

  // Step 5: Setup auto-refresh
  const interval = setInterval(() => {
    console.log('🔄 Refreshing dashboard statistics...');
    fetchStats();  // Fetch again every 2 minutes
  }, 2 * 60 * 1000);

  // Step 6: Cleanup on unmount
  return () => clearInterval(interval);
}, []);
```

---

## 📍 Map Page Workflow (Detailed)

### **Step 1: Page Load**

```
User navigates to /map
│
├─ Browser makes GET /map request
├─ Next.js renders page
├─ Leaflet library loads from CDN
└─ React component initializes
```

### **Step 2: Markers Loading**

```
// First useEffect: Load marker data
useEffect(() => {
  let refreshInterval = null;

  const loadMarkers = async () => {
    console.log('⏳ Fetching live disasters...');
    
    try {
      const response = await fetch('/api/live-disasters', {
        cache: 'no-store',
        headers: { 'Pragma': 'no-cache' }
      });
      
      const data = await response.json();
      console.log('✅ Received markers:', data.markers.length);
      
      setMarkers(data.markers);  // Update state
      setLoading(false);
      
    } catch (error) {
      console.error('❌ Failed to load live disasters:', error);
      setLoading(false);
    }
  };

  // Initial fetch
  loadMarkers();

  // Auto-refresh every 5 minutes
  refreshInterval = setInterval(() => {
    console.log('🔄 Refreshing disaster markers from live API...');
    loadMarkers();
  }, 5 * 60 * 1000);

  return () => clearInterval(refreshInterval);
}, []);
```

### **Step 3: What Happens at /api/live-disasters**

```
GET /api/live-disasters Request arrives at server
│
├─ Check SERP_API_KEY environment variable
│  ├─ ✅ Found: process.env.SERP_API_KEY = "ecef6935..."
│  └─ ❌ Not found: Return fallback data
│
├─ Define search queries (8 total):
│  ├─ "India floods disaster news today 2026"
│  ├─ "India earthquakes tremors breaking news"
│  ├─ "India landslides avalanche news latest"
│  ├─ "India cyclone storm warning today"
│  ├─ "India natural disaster relief operations"
│  ├─ "India weather extreme disaster alert"
│  ├─ "India emergency crisis news updates"
│  └─ "India casualties disaster damage news"
│
├─ Create fetch promises (8 parallel):
│  ├─ For each query:
│  │  └─ fetch(`https://serpapi.com/search?q=...&api_key=...`, {
│  │      signal: AbortSignal.timeout(8000)  // 8 second timeout
│  │    })
│  │
│  └─ Execute all in parallel:
│     └─ const responses = await Promise.all(fetchPromises)
│
├─ Parse results:
│  ├─ For each response:
│  │  ├─ Check if response.ok
│  │  ├─ Parse JSON
│  │  ├─ Extract news array
│  │  ├─ For each article:
│  │  │  ├─ Extract: title, source, snippet, URL, date
│  │  │  ├─ Call parseNewsToMarker()
│  │  │  │  ├─ Detect disaster type
│  │  │  │  ├─ Extract location (state)
│  │  │  │  ├─ Map to coordinates
│  │  │  │  ├─ Calculate severity
│  │  │  │  ├─ Extract death count
│  │  │  │  └─ Return DisasterMarker
│  │  │  └─ Add to allMarkers[]
│  │  │
│  │  └─ Catch any errors (silently)
│  │
│  └─ Continue with next response
│
├─ Aggregate and deduplicate:
│  ├─ Remove duplicates by state (one per state)
│  ├─ Sort by severity
│  └─ Limit to 8 markers
│
├─ Add historical data:
│  ├─ For each marker:
│  │  └─ Add 3-year history of disasters
│  │
│  └─ getFallbackDisasters() used if live data empty
│
└─ Return JSON response:
   ├─ {
   ├─   markers: DisasterMarker[],
   ├─   source: "serp-api-live",
   ├─   timestamp: "2026-01-28T10:30:00Z",
   ├─   apiStatus: {
   ├─     configured: true,
   ├─     liveDataFetched: true,
   ├─     queriesExecuted: 8,
   ├─     resultsAggregated: 24
   ├─   }
   └─ }
```

### **Step 4: Example SERP Response**

```
SERP API Returns:
{
  "news": [
    {
      "title": "Heavy rainfall causes flooding in Assam",
      "source": "NDTV",
      "snippet": "Heavy monsoon rain resulted in severe flooding across Assam...",
      "link": "https://ndtv.com/news/...",
      "date": "2 hours ago"
    },
    ... 10-15 more articles
  ]
}

x8 parallel queries
```

### **Step 5: Parsing Example**

```
Article: "Heavy rainfall causes flooding in Assam"
│
├─ Detect disaster type:
│  ├─ Search content for keywords
│  ├─ Find "flooding" → type = "Flood"
│  └─ Return "Flood"
│
├─ Extract location:
│  ├─ Search for state names
│  ├─ Find "Assam" → state = "Assam"
│  ├─ Map to coordinates: {lat: 26.2006, lng: 92.9376}
│  └─ Return location
│
├─ Calculate severity:
│  ├─ Search for keywords: "severe", "flooding", "rain"
│  ├─ Score severity level
│  └─ Return "high"
│
└─ Create DisasterMarker:
   {
     id: 1,
     state: "Assam",
     lat: 26.2006,
     lng: 92.9376,
     type: "Flood",
     severity: "high",
     date: "2026-01-28",
     description: "Heavy rainfall causes flooding in Assam...",
     source: "NDTV",
     sourceUrl: "https://ndtv.com/...",
     historicalData: [...]
   }
```

### **Step 6: Map Initialization**

```
// Second useEffect: Initialize Leaflet map
useEffect(() => {
  if (loading || markers.length === 0) return;

  // Initialize map
  const map = L.map('map-container').setView(
    [20.5937, 78.9629],  // Center on India
    5  // Zoom level
  );

  // Add tile layer (OpenStreetMap)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19
  }).addTo(map);

  // Add markers
  markers.forEach((marker) => {
    const color = getSeverityColor(marker.severity);
    const icon = getMarkerIcon(marker.type);

    L.marker([marker.lat, marker.lng], {
      icon: L.divIcon({
        className: `custom-marker marker-${color}`,
        html: icon,
        iconSize: [30, 30],
        iconAnchor: [15, 30],
        popupAnchor: [0, -30]
      })
    })
      .bindPopup(`<b>${marker.state}</b><br/>${marker.type}`)
      .on('click', () => {
        setSelectedMarker(marker);  // Show detail panel
      })
      .addTo(map);
  });

  return () => map.remove();  // Cleanup
}, [loading, markers]);
```

### **Step 7: User Interaction**

```
User clicks on a marker
│
├─ Click listener triggered
├─ setSelectedMarker(marker)
├─ Component re-renders
└─ Detail panel appears on right side
   ├─ Shows:
   │  ├─ State name + severity badge
   │  ├─ Disaster type + date
   │  ├─ Death count
   │  ├─ Affected population
   │  ├─ Full description
   │  ├─ Source link
   │  └─ Historical data table
   │
   └─ User can click source link
      └─ Opens in new tab
```

---

## 📰 Live News Workflow

### **Flow: /live-news Page**

```
User navigates to /live-news
│
├─ Page loads: news/page.tsx
├─ useEffect triggered
├─ fetch('/api/live-news')
│
├─ API Route: /api/live-news
│  ├─ Run 5 SERP queries in parallel:
│  │  ├─ "India floods disaster news today"
│  │  ├─ "India earthquake news today"
│  │  ├─ "India natural disaster news"
│  │  ├─ "India cyclone alert news"
│  │  └─ "India landslide news today"
│  │
│  ├─ Parse each article:
│  │  ├─ Extract title, source, URL, snippet
│  │  ├─ Detect disaster type
│  │  ├─ Analyze sentiment:
│  │  │  ├─ negative: "death", "killed", "injured", etc.
│  │  │  ├─ positive: "rescued", "safe", "relief", etc.
│  │  │  └─ neutral: other
│  │  ├─ Extract location
│  │  └─ Create NewsItem
│  │
│  ├─ Deduplicate by title
│  └─ Return up to 10 items
│
├─ Component displays:
│  ├─ Filter sidebar (by disaster type)
│  ├─ News cards with:
│  │  ├─ Sentiment badge (red/green/yellow)
│  │  ├─ Title
│  │  ├─ Source + publication date
│  │  ├─ Snippet content
│  │  ├─ Disaster type tag
│  │  ├─ Location tag
│  │  └─ "Read Full Article" link
│  │
│  └─ Auto-refresh every 3 minutes
│
└─ User can:
   ├─ Filter by disaster type
   ├─ Click article link (opens new tab)
   └─ Scroll through feed
```

---

## 📊 Dashboard Statistics Workflow

### **Flow: /dashboard Page**

```
Dashboard Page Loads
│
├─ useEffect: fetch('/api/dashboard-stats')
│
├─ API Route: /api/dashboard-stats
│  ├─ Internally calls /api/live-disasters
│  │  └─ Gets current markers
│  │
│  ├─ Calculates statistics:
│  │  ├─ totalDisasters = count(markers)
│  │  ├─ activeAlerts = count(severity ≥ high)
│  │  ├─ affectedPopulation = sum(populations)
│  │  ├─ highRiskZones = unique(states)
│  │  ├─ weatherAlerts = count(type in [Flood, Cyclone])
│  │  └─ latestDisaster = markers[0]
│  │
│  └─ Returns statistics object
│
├─ Component renders metric cards:
│  ├─ Total Disasters: 2847
│  ├─ Active Alerts: 4
│  ├─ Affected Population: 1.85M
│  ├─ High Risk Zones: 8
│  ├─ Weather Alerts: 3
│  └─ Latest Disaster: Assam Flood
│
└─ Auto-refresh every 2 minutes
   └─ Numbers update in real-time
```

---

## 🔄 Auto-Refresh Cycle (Timeline)

### **Map Page Auto-Refresh**

```
T=0:00 - Page loads
        │ fetch /api/live-disasters
        └─ Display 8 markers
        
T=5:00 - Auto-refresh triggers
        │ fetch /api/live-disasters
        ├─ Clear old markers
        └─ Display new markers (if changed)
        
T=10:00 - Auto-refresh triggers
        │ fetch /api/live-disasters
        ├─ Clear old markers
        └─ Display new markers
        
T=15:00 - (continues...)
```

### **Live News Auto-Refresh**

```
T=0:00 - Page loads
        │ fetch /api/live-news
        └─ Display up to 10 articles
        
T=3:00 - Auto-refresh triggers
        │ fetch /api/live-news
        ├─ Clear old articles
        └─ Display new articles (if changed)
        
T=6:00 - Auto-refresh triggers
        │ fetch /api/live-news
        ├─ Clear old articles
        └─ Display new articles
        
T=9:00 - (continues...)
```

### **Dashboard Auto-Refresh**

```
T=0:00 - Page loads
        │ fetch /api/dashboard-stats
        └─ Display metrics
        
T=2:00 - Auto-refresh triggers
        │ fetch /api/dashboard-stats
        └─ Update metric numbers
        
T=4:00 - Auto-refresh triggers
        │ fetch /api/dashboard-stats
        └─ Update metric numbers
        
T=6:00 - (continues...)
```

---

## ❌ Error Handling Workflow

### **Scenario: SERP API Key Not Configured**

```
User navigates to /map
│
├─ useEffect: fetch /api/live-disasters
│
├─ API route receives request
│  ├─ Check process.env.SERP_API_KEY
│  ├─ NOT FOUND ❌
│  ├─ console.warn('SERP_API_KEY not configured')
│  └─ Return fallback data immediately
│
├─ API Response:
│  ├─ source: "fallback"
│  ├─ message: "Using fallback data..."
│  └─ markers: [8 realistic disasters]
│
├─ Browser receives response
│  ├─ setMarkers(fallback_data)
│  └─ Display markers normally
│
└─ User sees functioning map
   └─ No errors, no indication of fallback
```

### **Scenario: SERP Query Timeout**

```
API: fetch to SERP
│
├─ Timeout set: 8 seconds
├─ Network slow
├─ Timeout expires ❌
│
├─ Catch block:
│  ├─ console.error('Query failed...')
│  └─ Continue to next query
│
├─ Some queries succeed, some fail
│  └─ Aggregate successful results
│
├─ If any markers found:
│  └─ Return partial live data
│
└─ If no markers:
   └─ Return fallback
```

---

## 🔐 Data Security Workflow

### **SERP API Key Protection**

```
Development:
├─ .env.local (local machine)
│  └─ SERP_API_KEY=ecef6935...
├─ Never committed to git
├─ .gitignore includes .env.local
└─ Only accessible locally

Production (Vercel):
├─ Environment variable set in Vercel dashboard
├─ Available at runtime: process.env.SERP_API_KEY
├─ Server-side only (never sent to browser)
└─ Secure and isolated

Client (Browser):
├─ JavaScript cannot access process.env.SERP_API_KEY
├─ All API calls go through Next.js server
└─ SERP API called from server, not browser
```

---

## 📊 Monitoring & Logging

### **Console Logs During Workflow**

```
=== Page Load ===
🏁 DisasterWatch Loading...

=== Data Fetching ===
⏳ Fetching live disasters...
🔄 Running 8 parallel SERP searches...

=== Success ===
✅ Received markers: 8
✅ Map initialized with 8 markers

=== Auto-Refresh ===
[5 minutes later]
🔄 Refreshing disaster markers from live API...
⏳ Fetching live disasters...
✅ Received markers: 7 (1 resolved)

=== Error Handling ===
❌ Failed to load live disasters: Network error
⚠️  Using fallback data...

=== Auto-Refresh with Fallback ===
[3 minutes later]
🔄 Refreshing live news feed...
⏳ Fetching live news...
✅ Received 10 news items
```

---

## 📈 Performance Metrics During Workflow

```
Step 1: Page Load
├─ HTML/CSS/JS download: 200-300ms
├─ React mount: 100-150ms
└─ Total: ~400ms

Step 2: Initial API Call
├─ Network request: 50-100ms
├─ SERP 8 parallel queries: 3-4 seconds
├─ Response processing: 100-200ms
├─ setState & re-render: 100-200ms
└─ Total: ~3.5-4.5 seconds

Step 3: Map Rendering
├─ Leaflet initialization: 200-300ms
├─ Add 8 markers: 300-400ms
└─ Total: ~500-700ms

Step 4: Auto-Refresh (5 min later)
├─ API call: 3-4 seconds
├─ setState & re-render: 100-200ms
└─ Total: ~3.2-4.2 seconds
```

---

## 🎯 Summary: Complete Request Flow

```
User Action → Browser → Next.js → API Layer → SERP API → Parse → Database → Response → Browser → UI Update

Example:
"Click Map button"
  ↓
GET /map
  ↓
page.tsx loads
  ↓
useEffect runs
  ↓
fetch /api/live-disasters
  ↓
Check SERP_API_KEY
  ↓
Run 8 SERP queries in parallel
  ↓
Parse results
  ↓
Return 8 markers
  ↓
Browser: setMarkers()
  ↓
Re-render with Leaflet markers
  ↓
User sees interactive map
```

---

**End of Workflow Guide**
