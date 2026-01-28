# 🏗️ DisasterWatch - Complete System Architecture

**Version:** 1.0.0 | **Date:** January 28, 2026 | **Status:** Production Ready

---

## 📊 System Overview

DisasterWatch is a **real-time disaster detection and management system** for India that:

1. **Fetches live disaster news** from SERP API (5-8 parallel searches)
2. **Parses and aggregates** results into structured marker data
3. **Updates in real-time** with auto-refresh intervals
4. **Displays dynamically** on interactive map, news feed, and dashboard
5. **Falls back gracefully** if API is unavailable

---

## 🏗️ Architecture Layers

### **1. Presentation Layer (Frontend)**

Located in `/app` directory:

```
Presentation Layer (React 18 + Next.js 16)
│
├─ /map/page.tsx
│  ├─ Leaflet.js interactive map
│  ├─ Real-time marker rendering
│  ├─ Click handlers for details
│  ├─ 5-minute auto-refresh
│  └─ useEffect with setInterval
│
├─ /live-news/page.tsx
│  ├─ News feed cards
│  ├─ Sentiment badges
│  ├─ Type/location filters
│  ├─ 3-minute auto-refresh
│  └─ External link handling
│
├─ /dashboard/page.tsx
│  ├─ Metric cards (live stats)
│  ├─ Active alerts display
│  ├─ Affected population
│  ├─ 2-minute auto-refresh
│  └─ Latest disaster highlight
│
└─ /[other pages]/
   ├─ Analytics & charts
   ├─ Predictions
   ├─ SOS/Emergency
   └─ Static pages
```

**Key Features:**
- TypeScript for type safety
- Tailwind CSS for styling
- shadcn/ui components
- Recharts for visualizations
- Leaflet.js for mapping

---

### **2. API Layer (Next.js Routes)**

Located in `/app/api` directory:

```
API Layer (Node.js Runtime)
│
├─ /api/live-disasters/route.ts
│  ├─ Input: None
│  ├─ Process:
│  │  ├─ Check SERP_API_KEY
│  │  ├─ Run 8 parallel SERP queries
│  │  ├─ Parse responses
│  │  ├─ Deduplicate by state
│  │  ├─ Add historical data
│  │  └─ Limit to 8 markers
│  │
│  ├─ Output: DisasterMarker[]
│  └─ Cache: no-store (real-time)
│
├─ /api/live-news/route.ts
│  ├─ Input: None
│  ├─ Process:
│  │  ├─ Run 5 parallel SERP queries
│  │  ├─ Parse news articles
│  │  ├─ Detect sentiment & location
│  │  ├─ Classify disaster type
│  │  └─ Deduplicate
│  │
│  ├─ Output: NewsItem[]
│  └─ Cache: no-store
│
├─ /api/dashboard-stats/route.ts
│  ├─ Input: None
│  ├─ Process:
│  │  ├─ Call /api/live-disasters
│  │  ├─ Aggregate statistics
│  │  ├─ Count alerts
│  │  ├─ Sum populations
│  │  └─ Calculate metrics
│  │
│  ├─ Output: DashboardStats
│  └─ Cache: no-store
│
└─ /api/disaster-details/route.ts
   ├─ Input: location query param
   ├─ Process:
   │  └─ Look up historical data
   │
   ├─ Output: HistoricalData
   └─ Cache: revalidate (static)
```

**Key Features:**
- TypeScript for type safety
- Error handling with try-catch
- Fallback mechanism
- No caching (real-time)
- Parallel Promise.all() for speed
- Timeout protection (8s)

---

### **3. External Data Layer**

```
External Data Sources
│
├─ SERP API (SerpAPI)
│  ├─ Base: https://serpapi.com/search
│  ├─ Auth: API key in query param
│  ├─ Queries: 5-8 disaster-related searches
│  ├─ Response: JSON with news articles
│  ├─ Rate Limit: 100/month (free tier)
│  └─ Timeout: 8 seconds
│
└─ Fallback Data
   ├─ 8 realistic disaster scenarios
   ├─ 2-3 year historical data each
   ├─ Predefined state locations
   └─ Used when SERP unavailable
```

---

## 📡 Data Flow Sequences

### **Sequence 1: Page Load → Data Fetch → Display**

```
User Opens /map
│
├─ Browser renders page.tsx
│  ├─ Returns JSX + Leaflet container
│  └─ useEffect hook registered
│
├─ useEffect hook executes
│  ├─ fetch('/api/live-disasters', {
│  │    cache: 'no-store',
│  │    headers: { 'Pragma': 'no-cache' }
│  │  })
│  └─ setMarkers(data.markers)
│
├─ API receives request
│  ├─ GET /api/live-disasters
│  ├─ Check SERP_API_KEY env var
│  └─ Execute 8 parallel SERP searches
│
├─ SERP API returns results
│  ├─ Query 1: "India floods..." → 10-15 articles
│  ├─ Query 2: "India earthquakes..." → 10-15 articles
│  ├─ Query 3-8: Similar → 10-15 articles each
│  └─ Total: ~80-120 articles
│
├─ API parses results
│  ├─ For each article:
│  │  ├─ Extract title, source, URL, snippet
│  │  ├─ parseNewsToMarker()
│  │  │  ├─ Detect disaster type
│  │  │  ├─ Extract location
│  │  │  ├─ Calculate severity
│  │  │  ├─ Extract casualties
│  │  │  └─ Return DisasterMarker
│  │  └─ Add to allMarkers[]
│  │
│  ├─ Deduplicate by state
│  │  └─ Keep first occurrence per state
│  │
│  ├─ Slice to 8 markers
│  └─ Add historical data
│
├─ API returns JSON response
│  └─ {
│       markers: DisasterMarker[],
│       source: "serp-api-live",
│       timestamp: "2026-01-28T...",
│       apiStatus: {...}
│     }
│
├─ Client receives response
│  ├─ setMarkers(data.markers)
│  ├─ setLoading(false)
│  └─ Component re-renders
│
└─ Display on Leaflet map
   ├─ Center: [20.5937, 78.9629] (India)
   ├─ Zoom: 5
   ├─ For each marker:
   │  ├─ Create L.marker()
   │  ├─ Set position (lat, lng)
   │  ├─ Set color by severity
   │  ├─ Add popup
   │  └─ Add click listener
   └─ Render 8 markers
```

---

### **Sequence 2: Auto-Refresh Cycle**

```
Initial Load Complete (Map page)
│
├─ useEffect registers interval
│  └─ setInterval(() => {
│       loadMarkers(); // Fetch again
│     }, 5 * 60 * 1000) // 5 minutes
│
├─ [5 minute interval passes]
│
├─ loadMarkers() executes
│  ├─ fetch('/api/live-disasters')
│  ├─ console.log('🔄 Refreshing...')
│  ├─ setMarkers(newData)
│  └─ Map updates
│
├─ User sees new markers
│  ├─ Old markers cleared
│  ├─ New markers rendered
│  └─ UI updates automatically
│
├─ [Another 5 minutes pass]
│
└─ Repeat cycle
```

---

### **Sequence 3: SERP API Query Execution**

```
API receives request for /api/live-disasters
│
├─ Get SERP_API_KEY from environment
│  └─ process.env.SERP_API_KEY
│
├─ Define 8 search queries
│  ├─ "India floods disaster news today 2026"
│  ├─ "India earthquakes tremors breaking news"
│  ├─ "India landslides avalanche news latest"
│  ├─ "India cyclone storm warning today"
│  ├─ "India natural disaster relief operations"
│  ├─ "India weather extreme disaster alert"
│  ├─ "India emergency crisis news updates"
│  └─ "India casualties disaster damage news"
│
├─ Create fetch promises for all queries
│  ├─ const promises = queries.map(q =>
│  │    fetch(`https://serpapi.com/search?q=...&api_key=...`, {
│  │      signal: AbortSignal.timeout(8000)
│  │    })
│  │  )
│
├─ Execute all in parallel
│  └─ await Promise.all(promises)
│
├─ For each response:
│  ├─ Check response.ok
│  ├─ Parse JSON
│  ├─ Extract data.news array
│  ├─ For each article in news:
│  │  ├─ Parse to DisasterMarker
│  │  ├─ Check for duplicates
│  │  ├─ Add to allMarkers
│  │  └─ If already 8 markers, break
│  │
│  └─ Catch any errors silently
│
├─ Deduplicate results
│  └─ Remove duplicates by state
│
├─ Finalize response
│  └─ {
│       markers: allMarkers.slice(0, 8),
│       source: "serp-api-live",
│       timestamp: new Date().toISOString(),
│       apiStatus: {
│         configured: true,
│         liveDataFetched: true,
│         queriesExecuted: 8,
│         resultsAggregated: count
│       }
│     }
│
└─ Send to client
```

---

## 🔄 Real-Time Update Architecture

### **Map Page Update Flow**

```
/map/page.tsx
│
├─ Component Mount
│  ├─ useState(markers)
│  ├─ useState(loading)
│  └─ useState(selectedMarker)
│
├─ useEffect Hook #1 (Data Loading)
│  ├─ Define loadMarkers()
│  ├─ Call loadMarkers() immediately
│  ├─ Set interval = setInterval(loadMarkers, 5*60*1000)
│  └─ Return cleanup: clearInterval(interval)
│
├─ useEffect Hook #2 (Map Initialization)
│  ├─ Check if markers loaded
│  ├─ Initialize L.map('map-container')
│  ├─ Add OSM tile layer
│  ├─ For each marker:
│  │  ├─ Create L.marker with icon
│  │  ├─ Bind popup
│  │  ├─ Add click handler
│  │  └─ Add to map
│  │
│  └─ Return cleanup: map.remove()
│
├─ State Changes Trigger Re-render
│  ├─ setMarkers() → re-render
│  ├─ Re-render clears old map
│  ├─ useEffect #2 runs again
│  ├─ New markers added
│  └─ UI updates
│
└─ User Interaction
   ├─ Click marker
   ├─ setSelectedMarker(marker)
   ├─ Detail panel appears
   └─ Show historical data
```

---

## 📊 Data Models

### **DisasterMarker**

```typescript
interface DisasterMarker {
  // Identification
  id: number;                              // Unique ID
  state: string;                           // Indian state name
  
  // Location
  lat: number;                             // Latitude
  lng: number;                             // Longitude
  
  // Disaster Info
  type: string;                            // Flood, Earthquake, Cyclone, etc.
  severity: 'low'|'medium'|'high'|'critical';
  date: string;                            // ISO 8601 format
  
  // Impact
  deaths?: number;                         // Casualty count
  affectedPopulation?: number;             // People affected
  magnitude?: number;                      // For earthquakes
  waterLevel?: string;                     // For floods
  
  // Content
  description: string;                     // Full description
  
  // Source
  source: string;                          // News organization
  sourceUrl: string;                       // URL to source
  newsUrl?: string;                        // Direct news URL
  
  // History
  historicalData?: Array<{
    year: number;
    type: string;
    deaths: number;
    description: string;
  }>;
}
```

### **NewsItem**

```typescript
interface NewsItem {
  id: number;                              // Unique ID
  title: string;                           // Headline
  source: string;                          // Publication
  published: string;                       // Time ago ("2 hours ago")
  url: string;                             // Article URL
  disasterType: string;                    // Detected type
  location: string;                        // Affected location
  sentiment: 'positive'|'negative'|'neutral';
  content: string;                         // Snippet
}
```

### **DashboardStats**

```typescript
interface DashboardStats {
  totalDisasters: number;                  // Count
  activeAlerts: number;                    // Critical + High
  affectedPopulation: number;              // Sum
  highRiskZones: number;                   // Unique states
  weatherAlerts: number;                   // Flood + Cyclone
  criticalCount: number;                   // Only critical severity
  latestDisaster: {
    state: string;
    type: string;
    date: string;
    severity: string;
    deaths?: number;
  };
}
```

---

## 🔍 Query Parsing Logic

### **Disaster Type Detection**

```
Input: Article title + snippet
│
├─ Search for keywords (case-insensitive)
│  ├─ "flood" → Flood
│  ├─ "earthquake" → Earthquake
│  ├─ "cyclone" → Cyclone
│  ├─ "landslide" → Landslide
│  ├─ "tsunami" → Tsunami
│  ├─ "fire" → Wildfire
│  └─ "drought" → Drought
│
└─ Return matched type OR fallback from search query
```

### **Location Extraction**

```
Input: Article title + snippet
│
├─ Search for Indian state names (28 states)
│  ├─ Exact match: "Assam" → Assam
│  ├─ Partial match: "Maharashtra..." → Maharashtra
│  └─ No match → "India"
│
├─ Map state to coordinates
│  └─ { state: "Assam", lat: 26.2006, lng: 92.9376 }
│
└─ Return location object
```

### **Severity Calculation**

```
Input: Article title + snippet
│
├─ Count critical keywords
│  ├─ Critical: death, killed, emergency, severe (weight: 3)
│  ├─ High: injured, damage, warning (weight: 2)
│  └─ Medium: flooding, displacement (weight: 1)
│
├─ Calculate score
│  └─ Total weight / count
│
├─ Map to severity
│  ├─ Score >= 2.5 → critical
│  ├─ Score >= 1.5 → high
│  ├─ Score >= 0.8 → medium
│  └─ Else → low
│
└─ Return severity string
```

### **Casualty Extraction**

```
Input: Article title + snippet
│
├─ Search for number patterns
│  ├─ Regex: /(\d+)\s*(people|deaths?|injured|affected)/i
│  ├─ Extract first match
│  └─ Convert to integer
│
├─ Return number OR undefined
└─ Example: "50 people killed" → 50
```

---

## 🛡️ Error Handling & Fallback

### **Fallback Decision Tree**

```
API Request Received
│
├─ Check SERP_API_KEY
│  ├─ If not configured
│  │  └─ Return fallback data
│  │
│  └─ If configured, continue
│
├─ Run parallel SERP queries
│  ├─ Each has 8-second timeout
│  ├─ Catch all errors silently
│  └─ Continue if some fail
│
├─ Check results
│  ├─ If got markers
│  │  └─ Return live data
│  │
│  └─ If no markers
│     └─ Return fallback
│
└─ Response always succeeds
   ├─ Live data OR
   └─ Fallback data
```

### **Fallback Data**

```
Fallback includes:
├─ 8 realistic disasters
├─ Each with 3-year history
├─ Predefined coordinates
├─ Realistic casualty numbers
└─ Source attribution

Triggered when:
├─ SERP API key not configured
├─ All SERP queries timeout/fail
├─ No articles returned
└─ Parsing errors
```

---

## ⚙️ Configuration

### **.env.local**

```env
SERP_API_KEY=ecef6935d8b086dabf8e125a67b80c425eb7b30e9961ac25727677f0ddbc2d7f
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
```

**Environment Variable Usage:**

```typescript
// In API routes (server-side)
const apiKey = process.env.SERP_API_KEY;  // Private

// In components (client-side)
const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;  // Public
```

---

## 📈 Performance Optimization

### **Parallel SERP Queries**

Instead of sequential:
```typescript
// ❌ Slow: 8 queries × 3 seconds = 24 seconds
for (const query of queries) {
  await fetch(...);
}

// ✅ Fast: 8 queries in parallel = 3-4 seconds
await Promise.all(queries.map(q => fetch(...)));
```

### **Deduplication**

```typescript
// Prevent duplicate markers by state
const seenStates = new Set<string>();

for (const marker of allMarkers) {
  if (!seenStates.has(marker.state)) {
    finalMarkers.push(marker);
    seenStates.add(marker.state);
  }
}
```

### **Auto-Refresh Intervals**

```
Interval lengths chosen for:
├─ User experience (not too often)
├─ API rate limits (100/month free tier)
├─ Data freshness
└─ System performance

Map: 5 minutes     (288 requests/day)
News: 3 minutes    (480 requests/day)
Dashboard: 2 minutes (720 requests/day)
```

---

## 🚀 Deployment Checklist

- [ ] `.env.local` created with SERP_API_KEY
- [ ] All API routes tested locally
- [ ] Pages auto-refresh verified
- [ ] Fallback data tested (remove API key temporarily)
- [ ] Browser console clear of errors
- [ ] Map displays correctly
- [ ] News feed shows articles
- [ ] Dashboard shows statistics
- [ ] Links open in new tabs
- [ ] Mobile responsive (Tailwind)
- [ ] Build succeeds: `npm run build`
- [ ] No TypeScript errors: `npm run type-check`

---

## 📊 Monitoring

### **Key Metrics**

```
Per API Endpoint:
├─ Response time (target: <5s)
├─ Success rate (target: 100%)
├─ SERP API hits
├─ Fallback usage count
└─ Error frequency

Per Page:
├─ Load time (target: <2s)
├─ Render time (target: <1s)
├─ User interactions
└─ Auto-refresh triggers
```

### **Logging**

```typescript
// In API routes
console.log('🔄 Refreshing disaster markers...');
console.error('API Error:', error);
console.warn('Using fallback data');

// In components
console.log('🔄 Refreshing data...');
console.error('Failed to fetch news:', error);
```

---

## 📝 Technical Specifications

| Component | Specification |
|-----------|---|
| **Framework** | Next.js 16.0.10 |
| **Runtime** | Node.js 18+ |
| **Language** | TypeScript 5+ |
| **Styling** | Tailwind CSS 4 |
| **Mapping** | Leaflet.js 1.9.4 |
| **Data Source** | SERP API |
| **Cache Strategy** | no-store (real-time) |
| **Update Frequency** | 2-5 minutes |
| **Marker Count** | 8 max |
| **News Items** | 10 max |
| **Database** | None (stateless) |

---

## 🔐 Security Considerations

1. **API Key Protection**
   - Stored in `.env.local` (never committed)
   - Server-side only (never sent to client)
   - Environment variable based

2. **Data Validation**
   - All SERP responses validated
   - Fallback for invalid data
   - Type-safe TypeScript

3. **Timeout Protection**
   - 8-second timeout per SERP query
   - Promise.race() pattern
   - Graceful degradation

4. **CORS**
   - SERP API called from server (no CORS issues)
   - No direct client-side API calls

---

**End of Architecture Documentation**
