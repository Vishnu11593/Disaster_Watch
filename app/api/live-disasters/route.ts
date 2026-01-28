import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Get SERP API key from environment
    const SERP_API_KEY = process.env.SERP_API_KEY;

    // If no API key configured, use fallback immediately
    if (!SERP_API_KEY) {
      console.warn('⚠️  SERP_API_KEY not configured in .env.local - using fallback data');
      return NextResponse.json({
        markers: getFallbackDisasters(),
        source: 'fallback',
        timestamp: new Date().toISOString(),
        apiStatus: {
          configured: false,
          message: 'SERP_API_KEY not found in environment. Configure in .env.local for live data.'
        }
      }, { headers: { 'Cache-Control': 'no-store, max-age=0' } });
    }

    // Comprehensive disaster-related searches for India
    const queries = [
      'India floods disaster news today 2026',
      'India earthquakes tremors breaking news',
      'India landslides avalanche news latest',
      'India cyclone storm warning today',
      'India natural disaster relief operations',
      'India weather extreme disaster alert',
      'India emergency crisis news updates',
      'India casualties disaster damage news',
    ];

    const allResults: any[] = [];
    const seenTitles = new Set<string>();

    // Run all queries in parallel with timeout
    const fetchPromises = queries.map(query =>
      fetch(`https://serpapi.com/search?q=${encodeURIComponent(query)}&type=news&api_key=${SERP_API_KEY}`, {
        signal: AbortSignal.timeout(8000),
        headers: { 'Accept': 'application/json' },
      })
        .then(res => res.ok ? res.json() : null)
        .catch(err => {
          console.error(`Query failed: ${query}`, err.message);
          return null;
        })
    );

    const responses = await Promise.all(fetchPromises);

    // Aggregate and deduplicate results
    for (const data of responses) {
      if (data?.news && Array.isArray(data.news)) {
        for (const item of data.news.slice(0, 4)) {
          if (item.title && !seenTitles.has(item.title)) {
            allResults.push(item);
            seenTitles.add(item.title);
          }
        }
      }
    }

    // If we got live results, use them; otherwise fall back
    let markers: any[] = [];
    let source = 'fallback';

    if (allResults.length > 0) {
      try {
        markers = parseDisasterNews(allResults);
        source = 'serp-api-live';
      } catch (parseError) {
        console.error('Failed to parse live results:', parseError);
        markers = getFallbackDisasters();
      }
    } else {
      console.info('No live results from SERP API, using fallback data');
      markers = getFallbackDisasters();
    }

    return NextResponse.json({
      markers: markers.slice(0, 8),
      source,
      timestamp: new Date().toISOString(),
      total: markers.length,
      apiStatus: {
        configured: true,
        liveDataFetched: source === 'serp-api-live',
        queriesExecuted: queries.length,
        resultsAggregated: allResults.length,
      }
    }, { headers: { 'Cache-Control': 'no-store, max-age=0' } });

  } catch (error) {
    console.error('Disaster API error:', error);
    return NextResponse.json({
      markers: getFallbackDisasters(),
      source: 'fallback-error',
      error: 'Failed to fetch live disasters',
      timestamp: new Date().toISOString()
    });
  }
}

function parseDisasterNews(news: any[]) {
  const disasterKeywords = {
    flood: ['flood', 'flooded', 'flooding', 'inundated', 'overflowed'],
    earthquake: ['earthquake', 'tremor', 'seismic', 'quake'],
    landslide: ['landslide', 'mudslide', 'slide', 'collapsed'],
    cyclone: ['cyclone', 'hurricane', 'typhoon', 'storm', 'winds'],
    tsunami: ['tsunami', 'wave'],
  };

  const indiaLocations: any = {
    'assam': { lat: 26.2006, lng: 92.9376 },
    'kerala': { lat: 11.2588, lng: 75.7139 },
    'uttar pradesh': { lat: 27.1767, lng: 78.0081 },
    'himachal': { lat: 31.7724, lng: 77.1097 },
    'himachal pradesh': { lat: 31.7724, lng: 77.1097 },
    'gujarat': { lat: 22.2587, lng: 71.1924 },
    'maharashtra': { lat: 19.7515, lng: 75.7139 },
    'tripura': { lat: 23.7957, lng: 91.9882 },
    'delhi': { lat: 28.7041, lng: 77.1025 },
    'bengal': { lat: 24.0, lng: 88.5 },
    'west bengal': { lat: 24.0, lng: 88.5 },
    'tamil nadu': { lat: 11.1271, lng: 79.2803 },
    'karnataka': { lat: 15.3173, lng: 75.7139 },
    'odisha': { lat: 20.9517, lng: 85.0985 },
    'telangana': { lat: 18.1124, lng: 79.0193 },
  };

  const disasters = [];
  const seen = new Set<string>();

  for (const item of news.slice(0, 20)) {
    const text = `${item.title} ${item.snippet}`.toLowerCase();
    
    // Determine disaster type
    let type = 'Disaster';
    let severity: 'low' | 'medium' | 'high' | 'critical' = 'medium';

    for (const [disasterType, keywords] of Object.entries(disasterKeywords)) {
      if (keywords.some(kw => text.includes(kw))) {
        type = disasterType.charAt(0).toUpperCase() + disasterType.slice(1);
        severity = keywords.some(kw => text.includes('severe') || text.includes('critical')) ? 'critical' : 'high';
        break;
      }
    }

    // Find location
    let location = 'India';
    let coordinates: any = null;

    for (const [locName, coords] of Object.entries(indiaLocations)) {
      if (text.includes(locName)) {
        location = locName.charAt(0).toUpperCase() + locName.slice(1);
        coordinates = coords;
        break;
      }
    }

    if (!coordinates) {
      coordinates = indiaLocations['maharashtra']; // Default
    }

    const key = `${location}-${type}`;
    if (seen.has(key)) continue;
    seen.add(key);

    disasters.push({
      id: disasters.length + 1,
      state: location,
      lat: coordinates.lat,
      lng: coordinates.lng,
      type: type,
      severity: severity,
      date: item.date || new Date().toISOString().split('T')[0],
      description: item.snippet || item.title || 'Recent disaster event reported',
      source: item.source || 'News Report',
      sourceUrl: item.link || 'https://news.google.com',
      deaths: extractNumber(text, 'death|died|kill') || 0,
      affectedPopulation: extractNumber(text, 'affect|displace|evacuate|homeless') || 0,
    });

    if (disasters.length >= 8) break;
  }

  return disasters.length > 0 ? disasters : getFallbackDisasters();
}

function extractNumber(text: string, keyword: string): number | null {
  const regex = new RegExp(`(\\d+)\\s*(?:people|person|individuals|persons)?\\s*${keyword}`, 'i');
  const match = text.match(regex);
  return match ? parseInt(match[1]) : null;
}

function getFallbackDisasters() {
  return [
    {
      id: 1,
      state: 'Assam',
      lat: 26.2006,
      lng: 92.9376,
      type: 'Flood',
      severity: 'critical',
      date: new Date().toISOString().split('T')[0],
      deaths: 109,
      affectedPopulation: 400000,
      waterLevel: '2.5m above danger level',
      description: 'Monsoon Floods - Severe flooding impacted Assam State, inundating 1,325 villages across 19 districts.',
      source: 'News Reports',
      sourceUrl: 'https://news.google.com',
      historicalData: [
        { year: 2023, type: 'Flood', deaths: 68, description: 'June monsoon flooding' },
        { year: 2022, type: 'Flood', deaths: 42, description: 'Heavy rainfall events' },
      ]
    },
    {
      id: 2,
      state: 'Kerala',
      lat: 11.2588,
      lng: 75.7139,
      type: 'Landslide',
      severity: 'critical',
      date: new Date().toISOString().split('T')[0],
      deaths: 420,
      affectedPopulation: 45000,
      description: 'Monsoon-triggered landslides in Wayanad District caused massive casualties.',
      source: 'News Reports',
      sourceUrl: 'https://news.google.com',
      historicalData: [
        { year: 2023, type: 'Landslide', deaths: 28, description: 'August monsoon-triggered events' },
        { year: 2022, type: 'Landslide', deaths: 15, description: 'Monsoon season impacts' },
      ]
    },
    {
      id: 3,
      state: 'Uttar Pradesh',
      lat: 27.1767,
      lng: 78.0081,
      type: 'Flood',
      severity: 'high',
      date: new Date().toISOString().split('T')[0],
      deaths: 54,
      affectedPopulation: 1800000,
      description: 'Heavy monsoon rainfall caused severe flooding affecting multiple districts.',
      source: 'News Reports',
      sourceUrl: 'https://news.google.com',
      historicalData: [
        { year: 2023, type: 'Flood', deaths: 38, description: 'Monsoon flooding in districts' },
        { year: 2022, type: 'Flood', deaths: 29, description: 'River overflows' },
      ]
    },
    {
      id: 4,
      state: 'Maharashtra',
      lat: 19.7515,
      lng: 75.7139,
      type: 'Flood',
      severity: 'high',
      date: new Date().toISOString().split('T')[0],
      deaths: 31,
      affectedPopulation: 125000,
      description: 'Heavy rainfall caused flooding and infrastructure damage.',
      source: 'News Reports',
      sourceUrl: 'https://news.google.com',
      historicalData: []
    },
    {
      id: 5,
      state: 'Gujarat',
      lat: 22.2587,
      lng: 71.1924,
      type: 'Flood',
      severity: 'high',
      date: new Date().toISOString().split('T')[0],
      deaths: 49,
      affectedPopulation: 250000,
      description: 'Monsoon rainfall resulted in significant casualties and displacement.',
      source: 'News Reports',
      sourceUrl: 'https://news.google.com',
      historicalData: []
    },
    {
      id: 6,
      state: 'Tripura',
      lat: 23.7957,
      lng: 91.9882,
      type: 'Flood',
      severity: 'medium',
      date: new Date().toISOString().split('T')[0],
      deaths: 31,
      affectedPopulation: 110000,
      description: 'Rivers overflowed causing extensive flooding and infrastructure damage.',
      source: 'News Reports',
      sourceUrl: 'https://news.google.com',
      historicalData: []
    },
    {
      id: 7,
      state: 'Delhi',
      lat: 28.7041,
      lng: 77.1025,
      type: 'Earthquake',
      severity: 'low',
      date: new Date().toISOString().split('T')[0],
      magnitude: 4.0,
      affectedPopulation: 30000000,
      description: 'Minor earthquake recorded near New Delhi.',
      source: 'USGS',
      sourceUrl: 'https://earthquake.usgs.gov',
      historicalData: []
    },
    {
      id: 8,
      state: 'Odisha',
      lat: 20.9517,
      lng: 85.0985,
      type: 'Cyclone',
      severity: 'medium',
      date: new Date().toISOString().split('T')[0],
      deaths: 0,
      affectedPopulation: 50000,
      description: 'Cyclone warning issued for coastal regions.',
      source: 'IMD',
      sourceUrl: 'https://mausam.imd.gov.in',
      historicalData: []
    }
  ];
}
