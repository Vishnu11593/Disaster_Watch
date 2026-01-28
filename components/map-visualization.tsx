'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

// Simulated disaster data
const disasterMarkers = [
  { id: 1, name: 'Odisha Flood', type: 'Flood', lat: 20.9517, lng: 85.0985, severity: 9, state: 'Odisha' },
  { id: 2, name: 'Bihar Earthquake', type: 'Earthquake', lat: 25.0961, lng: 85.3131, severity: 7, state: 'Bihar' },
  { id: 3, name: 'Assam Cyclone', type: 'Cyclone', lat: 26.2006, lng: 92.9376, severity: 8, state: 'Assam' },
  { id: 4, name: 'Karnataka Wildfire', type: 'Wildfire', lat: 15.3173, lng: 75.7139, severity: 6, state: 'Karnataka' },
  { id: 5, name: 'Kerala Landslide', type: 'Landslide', lat: 10.8505, lng: 76.2711, severity: 5, state: 'Kerala' },
  { id: 6, name: 'Rajasthan Drought', type: 'Drought', lat: 27.0238, lng: 74.2179, severity: 4, state: 'Rajasthan' },
  { id: 7, name: 'Maharashtra Storm', type: 'Storm', lat: 19.7515, lng: 75.7139, severity: 6, state: 'Maharashtra' },
  { id: 8, name: 'West Bengal Tsunami', type: 'Tsunami', lat: 24.8355, lng: 88.2677, severity: 8, state: 'West Bengal' },
];

const disasterTypeColors = {
  'Flood': '#3b82f6',
  'Cyclone': '#8b5cf6',
  'Earthquake': '#ec4899',
  'Wildfire': '#f97316',
  'Landslide': '#eab308',
  'Drought': '#ef4444',
  'Tsunami': '#06b6d4',
  'Storm': '#f59e0b',
};

const severityColors = {
  1: '#22c55e',
  2: '#84cc16',
  3: '#eab308',
  4: '#f59e0b',
  5: '#f97316',
  6: '#ef4444',
  7: '#dc2626',
  8: '#b91c1c',
  9: '#7f1d1d',
  10: '#450a0a',
};

export default function MapVisualization() {
  const [selectedDisaster, setSelectedDisaster] = useState<typeof disasterMarkers[0] | null>(null);
  const [filteredType, setFilteredType] = useState<string | null>(null);

  const filtered = filteredType
    ? disasterMarkers.filter(d => d.type === filteredType)
    : disasterMarkers;

  const getSeverityLabel = (severity: number) => {
    if (severity <= 3) return 'Low';
    if (severity <= 5) return 'Medium';
    if (severity <= 7) return 'High';
    return 'Critical';
  };

  const getSeverityColor = (severity: number) => {
    if (severity <= 3) return 'bg-green-500/20 border-green-500 text-green-400';
    if (severity <= 5) return 'bg-yellow-500/20 border-yellow-500 text-yellow-400';
    if (severity <= 7) return 'bg-orange-500/20 border-orange-500 text-orange-400';
    return 'bg-red-500/20 border-red-500 text-red-400';
  };

  return (
    <div className="space-y-4">
      {/* Filter buttons */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilteredType(null)}
          className={`px-3 py-1 rounded-md text-sm transition-colors ${
            filteredType === null
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:bg-muted/80'
          }`}
        >
          All Types ({disasterMarkers.length})
        </button>
        {Object.keys(disasterTypeColors).map(type => (
          <button
            key={type}
            onClick={() => setFilteredType(type)}
            className={`px-3 py-1 rounded-md text-sm transition-colors ${
              filteredType === type
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {type} ({disasterMarkers.filter(d => d.type === type).length})
          </button>
        ))}
      </div>

      {/* Map container with styled markers */}
      <div className="relative w-full h-96 bg-card border border-border rounded-lg overflow-hidden">
        {/* SVG overlay for map visualization */}
        <svg className="w-full h-full" viewBox="0 0 800 600">
          {/* India map background */}
          <rect width="800" height="600" fill="rgba(30,30,30,0.5)" />

          {/* Grid lines */}
          <defs>
            <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(100,100,100,0.1)" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="800" height="600" fill="url(#grid)" />

          {/* Disaster markers */}
          {filtered.map((disaster) => {
            // Normalize coordinates to SVG space (India is roughly between 8-35°N, 68-97°E)
            const x = ((disaster.lng - 68) / 29) * 800;
            const y = 600 - ((disaster.lat - 8) / 27) * 600;

            return (
              <g
                key={disaster.id}
                onClick={() => setSelectedDisaster(disaster)}
                className="cursor-pointer"
              >
                {/* Ripple effect */}
                <circle
                  cx={x}
                  cy={y}
                  r={disaster.severity * 4}
                  fill={disasterTypeColors[disaster.type as keyof typeof disasterTypeColors]}
                  opacity="0.1"
                  className="animate-pulse"
                />
                {/* Main marker */}
                <circle
                  cx={x}
                  cy={y}
                  r="6"
                  fill={severityColors[disaster.severity as keyof typeof severityColors]}
                  stroke="white"
                  strokeWidth="2"
                  className="transition-all hover:r-8"
                />
                {/* Label on hover */}
                {selectedDisaster?.id === disaster.id && (
                  <text x={x} y={y - 15} textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">
                    {disaster.name}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {/* Legend */}
        <div className="absolute bottom-4 left-4 bg-card/90 backdrop-blur border border-border rounded-lg p-3 text-xs space-y-1 max-h-40 overflow-y-auto">
          <p className="font-semibold text-foreground mb-2">Severity Levels</p>
          <div className="space-y-1">
            {[1, 3, 5, 7, 9, 10].map(level => (
              <div key={level} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: severityColors[level as keyof typeof severityColors] }}
                />
                <span>{level} - {getSeverityLabel(level)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Selected disaster info */}
      {selectedDisaster && (
        <Card className="bg-card/70 border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">{selectedDisaster.name}</CardTitle>
              <Badge
                variant="outline"
                className={`${getSeverityColor(selectedDisaster.severity)}`}
              >
                Severity: {selectedDisaster.severity}/10
              </Badge>
            </div>
            <CardDescription>{selectedDisaster.state}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Type</p>
                <p className="text-sm font-semibold">{selectedDisaster.type}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Coordinates</p>
                <p className="text-sm font-semibold">{selectedDisaster.lat.toFixed(2)}°N, {selectedDisaster.lng.toFixed(2)}°E</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Click on map markers to view detailed information about each disaster event.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Disaster list */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle>Disaster Events ({filtered.length})</CardTitle>
          <CardDescription>All active and recent disaster incidents</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto">
            {filtered.map(disaster => (
              <div
                key={disaster.id}
                onClick={() => setSelectedDisaster(disaster)}
                className="p-3 rounded-lg bg-muted/20 hover:bg-muted/40 cursor-pointer transition-colors flex items-center justify-between border border-border/30"
              >
                <div className="flex items-center gap-3 flex-1">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: severityColors[disaster.severity as keyof typeof severityColors] }}
                  />
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{disaster.name}</p>
                    <p className="text-xs text-muted-foreground">{disaster.state}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">{disaster.type}</Badge>
                  <Badge
                    variant="outline"
                    className={`text-xs ${getSeverityColor(disaster.severity)}`}
                  >
                    S{disaster.severity}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
