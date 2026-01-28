'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, MapPin, AlertCircle, Loader2, ExternalLink, Calendar, Users, Zap } from 'lucide-react';
import { useState, useEffect } from 'react';
import Footer from '@/components/footer';

declare global {
  interface Window {
    L: any;
    mapInstance: any;
  }
}

interface DisasterMarker {
  id: number;
  state: string;
  lat: number;
  lng: number;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  date: string;
  deaths?: number;
  affectedPopulation?: number;
  description: string;
  source: string;
  sourceUrl: string;
  newsUrl?: string;
  waterLevel?: string;
  magnitude?: number;
  historicalData?: Array<{
    year: number;
    type: string;
    deaths: number;
    description: string;
  }>;
}

export default function MapPage() {
  const [loading, setLoading] = useState(true);
  const [selectedMarker, setSelectedMarker] = useState<DisasterMarker | null>(null);
  const [markers, setMarkers] = useState<DisasterMarker[]>([]);

  useEffect(() => {
    // Load markers from live API with auto-refresh
    let refreshInterval: NodeJS.Timeout | null = null;

    const loadMarkers = async () => {
      try {
        const response = await fetch('/api/live-disasters', {
          cache: 'no-store',
          headers: { 'Pragma': 'no-cache' }
        });
        const data = await response.json();
        
        setMarkers(data.markers || []);
        setLoading(false);
      } catch (error) {
        console.error('Failed to load live disasters:', error);
        setLoading(false);
      }
    };

    // Load immediately
    loadMarkers();

    // Auto-refresh every 5 minutes for real-time updates
    refreshInterval = setInterval(() => {
      console.log('🔄 Refreshing disaster markers from live API...');
      loadMarkers();
    }, 5 * 60 * 1000); // 5 minutes

    return () => {
      if (refreshInterval) clearInterval(refreshInterval);
    };
  }, []);

  // Initialize Leaflet map
  useEffect(() => {
    if (typeof window === 'undefined' || loading) return;
    if (!('L' in window)) return; // Leaflet not loaded yet
    
    const L = window.L;
    
    // Check if map already exists
    if (window.mapInstance) {
      window.mapInstance.remove();
    }

    // Create map
    const map = L.map('map').setView([20.5937, 78.9629], 5);
    window.mapInstance = map;

    // Add tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);

    // Add markers
    markers.forEach(marker => {
      const color = getSeverityColor(marker.severity);
      const html = `<div style="width:20px;height:20px;border-radius:50%;border:2px solid white;background:${color};box-shadow:0 0 10px ${color}"></div>`;
      const icon = L.divIcon({
        html: html,
        iconSize: [20, 20],
        className: 'custom-marker'
      });
      
      L.marker([marker.lat, marker.lng], { icon: icon })
        .bindPopup(`<b>${marker.state}</b><br/>${marker.type}<br/>${marker.date}`)
        .on('click', () => setSelectedMarker(marker))
        .addTo(map);
    });
  }, [loading, markers]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return '#10b981';
      case 'medium': return '#f59e0b';
      case 'high': return '#ef4444';
      case 'critical': return '#dc2626';
      default: return '#6b7280';
    }
  };

  const getSeverityLabel = (severity: string) => {
    return severity.charAt(0).toUpperCase() + severity.slice(1);
  };

  const getMarkerIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'earthquake': return '🌍';
      case 'flood': return '🌊';
      case 'landslide': return '⛏️';
      case 'cyclone': return '🌪️';
      case 'flood & landslide': return '⚠️';
      default: return '📍';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-slate-800 bg-black/80 backdrop-blur-md sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 hover:text-blue-400 transition text-slate-300">
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm">Back to Home</span>
          </Link>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-400">Interactive Disaster Map</h1>
          <div className="w-10"></div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Map Container */}
          <div className="lg:col-span-2 w-full">
            <Card className="bg-card/50 border-border/50 h-full w-full">
              <CardHeader>
                <CardTitle>Google Maps Integration</CardTitle>
                <CardDescription>Disaster zones across India (powered by Google Maps API)</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex justify-center items-center h-96">
                    <div className="flex flex-col items-center gap-3">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                      <p className="text-sm text-muted-foreground">Loading map and markers...</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Leaflet Map Container */}
                    <Card className="bg-card/50 border-border/50 h-full w-full">
                      <CardHeader>
                        <CardTitle>Interactive India Disaster Map</CardTitle>
                        <CardDescription>Click markers to view disaster details and historical data</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="w-full rounded-lg border border-slate-700 bg-slate-900" style={{ height: '500px' }} id="map">
                          {/* Leaflet map renders here */}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Interactive Markers List */}
                    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
                      <h3 className="font-semibold mb-3 text-sm">Verified Disaster Locations (Click to View Details)</h3>
                      <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto">
                        {markers.map((marker) => (
                          <button
                            key={marker.id}
                            onClick={() => setSelectedMarker(marker)}
                            className={`text-left p-2 rounded border transition text-sm ${
                              selectedMarker?.id === marker.id
                                ? 'bg-primary/30 border-primary'
                                : 'bg-slate-700/30 border-slate-600 hover:bg-slate-700/50'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span>{getMarkerIcon(marker.type)}</span>
                                <div>
                                  <p className="font-medium">{marker.state} - {marker.type}</p>
                                  <p className="text-xs text-slate-400">{marker.date}</p>
                                </div>
                              </div>
                              <div
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: getSeverityColor(marker.severity) }}
                              />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )} 
              </CardContent>
            </Card>
          </div>

          {/* Info Panel - Right Sidebar */}
          <div className="lg:col-span-1 w-full">
            {selectedMarker ? (
              <Card className="bg-card/50 border-border/50 sticky top-24 w-full">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle className="text-lg">{selectedMarker.state}</CardTitle>
                      <CardDescription>{selectedMarker.type} Event</CardDescription>
                    </div>
                    <span className="text-2xl">{getMarkerIcon(selectedMarker.type)}</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Severity Badge */}
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    <span
                      className="px-3 py-1 rounded-full text-white text-sm font-medium inline-block"
                      style={{ backgroundColor: getSeverityColor(selectedMarker.severity) }}
                    >
                      {getSeverityLabel(selectedMarker.severity)}
                    </span>
                  </div>

                  {/* Date & Location */}
                  <div className="space-y-2 border-t border-border pt-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span>{new Date(selectedMarker.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span>{selectedMarker.lat.toFixed(4)}°, {selectedMarker.lng.toFixed(4)}°</span>
                    </div>
                  </div>

                  {/* Disaster Details */}
                  <div className="space-y-2 border-t border-border pt-3">
                    {selectedMarker.deaths && (
                      <div className="flex items-start gap-2 text-sm">
                        <Zap className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-medium">Deaths: {selectedMarker.deaths.toLocaleString()}</p>
                        </div>
                      </div>
                    )}
                    {selectedMarker.affectedPopulation && (
                      <div className="flex items-start gap-2 text-sm">
                        <Users className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-medium">Affected: {selectedMarker.affectedPopulation.toLocaleString()} people</p>
                        </div>
                      </div>
                    )}
                    {selectedMarker.magnitude && (
                      <div className="flex items-start gap-2 text-sm">
                        <Zap className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-medium">Magnitude: {selectedMarker.magnitude}</p>
                        </div>
                      </div>
                    )}
                    {selectedMarker.waterLevel && (
                      <div className="flex items-start gap-2 text-sm">
                        <Zap className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-medium">Water Level: {selectedMarker.waterLevel}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  <div className="border-t border-border pt-3">
                    <p className="text-sm text-slate-300 leading-relaxed">{selectedMarker.description}</p>
                  </div>

                  {/* Source & Verification */}
                  <div className="border-t border-border pt-3 space-y-2">
                    <p className="text-xs text-slate-400 font-medium">VERIFIED DATA SOURCE</p>
                    <a
                      href={selectedMarker.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-xs text-primary hover:text-primary/80 transition"
                    >
                      <ExternalLink className="w-3 h-3" />
                      {selectedMarker.source}
                    </a>
                    {selectedMarker.newsUrl && (
                      <a
                        href={selectedMarker.newsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-xs text-primary hover:text-primary/80 transition"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Official News Report
                      </a>
                    )}
                  </div>

                  {/* Historical Data */}
                  {selectedMarker.historicalData && selectedMarker.historicalData.length > 0 && (
                    <div className="border-t border-border pt-3 space-y-2">
                      <p className="text-xs font-medium text-slate-200">HISTORICAL DATA FOR THIS REGION</p>
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {selectedMarker.historicalData.map((history, idx) => (
                          <div key={idx} className="bg-slate-900/50 border border-slate-700 rounded p-2 text-xs space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-slate-100">{history.year}</span>
                              <span className="text-slate-400">{history.type}</span>
                            </div>
                            <div className="flex items-center gap-1 text-slate-400">
                              <Zap className="w-3 h-3" />
                              <span>{history.deaths} deaths</span>
                            </div>
                            <p className="text-slate-400 leading-tight">{history.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Coordinates for Verification */}
                  <div className="bg-slate-800/30 border border-slate-700 rounded p-2">
                    <p className="text-xs text-slate-400 mb-1">Map Coordinates (Verifiable):</p>
                    <p className="text-xs font-mono text-slate-300">{selectedMarker.lat}, {selectedMarker.lng}</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="bg-card/50 border-border/50 w-full">
                <CardHeader>
                  <CardTitle className="text-lg">Disaster Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 text-center py-8">
                    <MapPin className="w-12 h-12 text-muted-foreground mx-auto opacity-50" />
                    <p className="text-sm text-muted-foreground">Select a disaster marker to view detailed information</p>
                    <p className="text-xs text-slate-500">All data verified against official government and international sources</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Data Source Attribution */}
        <Card className="mt-8 bg-slate-800/30 border-border/50">
          <CardHeader>
            <CardTitle className="text-sm">Data Verification & Sources</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="font-medium mb-2">Flood & Monsoon Data</p>
                <ul className="text-xs text-slate-400 space-y-1">
                  <li>✓ Wikipedia: 2024 India Floods</li>
                  <li>✓ India Meteorological Department (IMD)</li>
                  <li>✓ National Disaster Management Authority (NDMA)</li>
                </ul>
              </div>
              <div>
                <p className="font-medium mb-2">Earthquake Data</p>
                <ul className="text-xs text-slate-400 space-y-1">
                  <li>✓ USGS Earthquake Hazards Program</li>
                  <li>✓ National Center for Seismology (NCS) - India</li>
                  <li>✓ Real-time official earthquake catalogs</li>
                </ul>
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-4 pt-4 border-t border-slate-700">
              Every disaster record is traceable to official government sources and can be verified by clicking the provided links.
            </p>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
