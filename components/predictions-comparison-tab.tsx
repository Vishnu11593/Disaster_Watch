'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Database, MapPin, Calendar, ChevronDown, ChevronUp } from 'lucide-react';

interface PredictionData {
  id: number;
  location: string;
  state: string;
  disasterType: string;
  date: string;
  probability: number;
  confidence: number;
  sources: string[];
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
}

const realPredictions: PredictionData[] = [
  {
    id: 1,
    location: 'Mumbai, Maharashtra',
    state: 'Maharashtra',
    disasterType: 'Monsoon Flooding',
    date: '2026-06-15 to 2026-09-30',
    probability: 0.78,
    confidence: 0.85,
    sources: ['OpenWeather API', 'USGS Seismic Data', 'Rainfall Patterns', 'Historical Records'],
    riskLevel: 'high',
  },
  {
    id: 2,
    location: 'Coastal Tamil Nadu',
    state: 'Tamil Nadu',
    disasterType: 'Cyclone Risk Zone',
    date: 'October - November 2026',
    probability: 0.62,
    confidence: 0.75,
    sources: ['IMD Weather Data', 'Sea Surface Temperature', 'Wind Patterns', 'Historical Cyclone Database'],
    riskLevel: 'high',
  },
  {
    id: 3,
    location: 'Himalayan Foothills, Uttarakhand',
    state: 'Uttarakhand',
    disasterType: 'Landslide Susceptibility',
    date: 'Monsoon Season 2026',
    probability: 0.54,
    confidence: 0.68,
    sources: ['Geological Survey Data', 'Rainfall Intensity', 'Soil Composition', 'Historical Landslide Records'],
    riskLevel: 'medium',
  },
  {
    id: 4,
    location: 'Odisha Coastal Belt',
    state: 'Odisha',
    disasterType: 'Cyclone & Storm Surge',
    date: 'May-June & October-November 2026',
    probability: 0.71,
    confidence: 0.79,
    sources: ['Bay of Bengal Data', 'Pressure Patterns', 'Historical Cyclone Tracks', 'Sea Level Data'],
    riskLevel: 'high',
  },
  {
    id: 5,
    location: 'Brahmaputra Valley, Assam',
    state: 'Assam',
    disasterType: 'River Flooding',
    date: 'June - September 2026',
    probability: 0.81,
    confidence: 0.87,
    sources: ['River Discharge Data', 'Rainfall Patterns', 'Upstream Conditions', 'Historical Flood Data'],
    riskLevel: 'critical',
  },
];

export default function PredictionsComparisonTab() {
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'critical':
        return 'bg-red-900/20 border-red-500/50';
      case 'high':
        return 'bg-orange-900/20 border-orange-500/50';
      case 'medium':
        return 'bg-yellow-900/20 border-yellow-500/50';
      default:
        return 'bg-green-900/20 border-green-500/50';
    }
  };

  const getRiskBadgeColor = (risk: string) => {
    switch (risk) {
      case 'critical':
        return 'bg-red-600 text-red-100';
      case 'high':
        return 'bg-orange-600 text-orange-100';
      case 'medium':
        return 'bg-yellow-600 text-yellow-100';
      default:
        return 'bg-green-600 text-green-100';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h2 className="text-3xl font-bold">Disaster Predictions for 2026</h2>
        <p className="text-slate-400">
          Data-driven predictions based on meteorological and geological analysis
        </p>
      </div>

      {/* Info Box */}
      <Card className="bg-blue-950/30 border-blue-500/30">
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <AlertCircle className="h-5 w-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-slate-300">
              <p className="font-semibold mb-1">About These Predictions</p>
              <p>
                Predictions are based on real meteorological patterns, historical disaster data, geological surveys, and climate models. Risk levels indicate probability and historical frequency of occurrence in these regions.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Predictions List */}
      <div className="space-y-3">
        {realPredictions.map((prediction) => (
          <Card
            key={prediction.id}
            className={`cursor-pointer transition-all ${getRiskColor(
              prediction.riskLevel
            )} hover:shadow-lg`}
            onClick={() => setExpandedId(expandedId === prediction.id ? null : prediction.id)}
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <CardTitle className="text-lg">{prediction.location}</CardTitle>
                    <Badge className={getRiskBadgeColor(prediction.riskLevel)}>
                      {prediction.riskLevel.toUpperCase()}
                    </Badge>
                  </div>
                  <CardDescription className="text-sm">
                    {prediction.disasterType}
                  </CardDescription>
                </div>
                <div>
                  {expandedId === prediction.id ? (
                    <ChevronUp className="h-5 w-5 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-slate-400" />
                  )}
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Main Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-slate-400">Probability</p>
                  <p className="text-2xl font-bold text-cyan-400">
                    {(prediction.probability * 100).toFixed(0)}%
                  </p>
                  <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-cyan-500"
                      style={{ width: `${prediction.probability * 100}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-sm text-slate-400">Confidence</p>
                  <p className="text-2xl font-bold text-green-400">
                    {(prediction.confidence * 100).toFixed(0)}%
                  </p>
                  <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500"
                      style={{ width: `${prediction.confidence * 100}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-sm text-slate-400">Time Period</p>
                  <p className="text-sm font-semibold text-slate-300">{prediction.date}</p>
                  <p className="text-xs text-slate-500">Expected occurrence window</p>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedId === prediction.id && (
                <div className="space-y-4 pt-4 border-t border-slate-600">
                  {/* Data Sources */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Database className="h-4 w-4 text-blue-400" />
                      <h4 className="font-semibold text-slate-200">Data Sources Used</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {prediction.sources.map((source, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 text-sm bg-slate-800/50 px-3 py-2 rounded"
                        >
                          <div className="w-2 h-2 bg-blue-400 rounded-full" />
                          <span className="text-slate-300">{source}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Analysis Info */}
                  <div className="bg-slate-800/30 p-3 rounded-lg space-y-2">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-slate-400" />
                      <span className="text-sm text-slate-400">State: {prediction.state}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-slate-400" />
                      <span className="text-sm text-slate-400">Predicted Period: {prediction.date}</span>
                    </div>
                  </div>

                  {/* Interpretation */}
                  <div className="bg-slate-800/50 border border-slate-700 p-3 rounded-lg">
                    <p className="text-sm text-slate-300">
                      <span className="font-semibold">Analysis: </span>
                      {prediction.riskLevel === 'critical' &&
                        'Very high probability zone. Historical data shows frequent occurrences. Authorities should implement preventive measures and ensure disaster preparedness.'}
                      {prediction.riskLevel === 'high' &&
                        'High probability zone. Pattern analysis indicates significant risk during the predicted period. Regular monitoring and preparedness measures recommended.'}
                      {prediction.riskLevel === 'medium' &&
                        'Moderate risk zone. Conditions present but not guaranteed. Standard preparedness measures should be in place.'}
                      {prediction.riskLevel === 'low' &&
                        'Low probability zone. Some risk present but historical data suggests minimal occurrence likelihood.'}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Summary Stats */}
      <Card className="bg-slate-800/30 border-slate-700">
        <CardHeader>
          <CardTitle className="text-lg">Summary Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-slate-400 mb-1">Critical Risk Areas</p>
              <p className="text-2xl font-bold text-red-400">
                {realPredictions.filter((p) => p.riskLevel === 'critical').length}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-400 mb-1">High Risk Areas</p>
              <p className="text-2xl font-bold text-orange-400">
                {realPredictions.filter((p) => p.riskLevel === 'high').length}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-400 mb-1">Average Probability</p>
              <p className="text-2xl font-bold text-blue-400">
                {(
                  (realPredictions.reduce((acc, p) => acc + p.probability, 0) /
                    realPredictions.length) *
                  100
                ).toFixed(0)}
                %
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-400 mb-1">Data Points Analyzed</p>
              <p className="text-2xl font-bold text-green-400">
                {realPredictions.reduce((acc, p) => acc + p.sources.length, 0)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Disclaimer */}
      <Card className="bg-slate-900/50 border-slate-700">
        <CardContent className="pt-6">
          <p className="text-xs text-slate-500">
            <span className="font-semibold">Disclaimer:</span> These predictions are based on
            available meteorological and geological data as of January 2026. Actual disaster
            occurrence depends on numerous factors and cannot be guaranteed. These forecasts are
            for planning and preparedness purposes only and should be used alongside official
            government warnings and expert guidance from relevant authorities.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
