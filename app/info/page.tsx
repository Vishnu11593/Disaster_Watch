'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Map, AlertCircle, Waves, Wind, Mountain } from 'lucide-react';
import Footer from '@/components/footer';

interface SeismicZone {
  number: number;
  name: string;
  states: string[];
  pgaValue: number;
  description: string;
}

interface CycloneZone {
  name: string;
  states: string[];
  season: string;
  intensity: string;
}

export default function InfoPage() {
  const seismicZones: SeismicZone[] = [
    {
      number: 1,
      name: 'Zone I (Least Seismic Risk)',
      states: ['Deccan Plateau', 'Madhya Pradesh interior'],
      pgaValue: 0.04,
      description: 'Areas with minimal seismic activity. Expected acceleration between 0.02-0.04g.'
    },
    {
      number: 2,
      name: 'Zone II (Low Seismic Risk)',
      states: ['Gujarat plains', 'Rajasthan', 'Western Uttar Pradesh'],
      pgaValue: 0.1,
      description: 'Low seismic activity areas. Expected acceleration between 0.04-0.08g.'
    },
    {
      number: 3,
      name: 'Zone III (Moderate Seismic Risk)',
      states: ['Maharashtra', 'Odisha', 'Northern Jharkhand'],
      pgaValue: 0.16,
      description: 'Moderate seismic hazard areas. Expected acceleration between 0.08-0.16g.'
    },
    {
      number: 4,
      name: 'Zone IV (High Seismic Risk)',
      states: ['Jammu & Kashmir', 'Himachal Pradesh', 'Uttarakhand', 'North-Eastern states'],
      pgaValue: 0.24,
      description: 'High seismic activity zones. Expected acceleration between 0.16-0.24g. Frequent moderate earthquakes.'
    },
    {
      number: 5,
      name: 'Zone V (Very High Seismic Risk)',
      states: ['Andaman & Nicobar Islands', 'Parts of Jammu & Kashmir'],
      pgaValue: 0.36,
      description: 'Highest seismic risk zones. Expected acceleration >0.24g. Subject to major earthquakes.'
    }
  ];

  const cycloneZones: CycloneZone[] = [
    {
      name: 'Eastern Coast (Bay of Bengal)',
      states: ['Odisha', 'Andhra Pradesh', 'Tamil Nadu', 'West Bengal'],
      season: 'May-November (Primary: April-May, Oct-Nov)',
      intensity: 'Severe to Very Severe'
    },
    {
      name: 'Western Coast (Arabian Sea)',
      states: ['Gujarat', 'Maharashtra', 'Kerala', 'Karnataka'],
      season: 'June-November (Primary: June-July, Sept-Oct)',
      intensity: 'Moderate to Severe'
    },
    {
      name: 'Andaman & Nicobar Islands',
      states: ['Andaman & Nicobar Islands'],
      season: 'April-November (year-round threat)',
      intensity: 'Moderate to Severe'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-slate-950 to-black flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-black/80 backdrop-blur-md sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 hover:text-blue-400 transition text-slate-300">
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm">Back to Home</span>
          </Link>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-400">Disaster Information</h1>
          <div className="w-10"></div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Overview */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <p>
              India is one of the world's most disaster-prone countries, facing threats from multiple types of natural disasters including earthquakes, cyclones, floods, landslides, and droughts. This platform provides comprehensive information about disaster-prone zones and risk areas.
            </p>
            <p>
              The seismic and cyclone zones are classified based on IS 1893 (Criteria for Earthquake Resistant Design of Structures) and IMD (Indian Meteorological Department) data respectively.
            </p>
          </CardContent>
        </Card>

        {/* Seismic Zones */}
        <div>
          <h2 className="text-3xl font-bold mb-6 flex items-center gap-2">
            <Mountain className="w-8 h-8 text-primary" />
            Seismic Zones (IS 1893 Classification)
          </h2>

          <div className="space-y-4">
            {seismicZones.map((zone) => (
              <Card key={zone.number} className="bg-card/50 border-border/50 hover:border-border transition">
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-lg mb-1">{zone.name}</h3>
                        <p className="text-sm text-muted-foreground">{zone.description}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Peak Ground Acceleration</p>
                        <p className="font-semibold text-lg">{zone.pgaValue}g</p>
                      </div>
                    </div>

                    <div className="bg-slate-800/50 rounded p-3">
                      <p className="text-xs text-muted-foreground mb-2">Affected States/Regions:</p>
                      <div className="flex flex-wrap gap-2">
                        {zone.states.map((state, idx) => (
                          <span key={idx} className="text-xs bg-primary/20 text-primary px-2 py-1 rounded">
                            {state}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Cyclone Zones */}
        <div>
          <h2 className="text-3xl font-bold mb-6 flex items-center gap-2">
            <Wind className="w-8 h-8 text-primary" />
            Cyclone-Prone Zones
          </h2>

          <div className="space-y-4">
            {cycloneZones.map((zone, idx) => (
              <Card key={idx} className="bg-card/50 border-border/50 hover:border-border transition">
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    <h3 className="font-semibold text-lg">{zone.name}</h3>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="bg-slate-800/50 rounded p-3">
                        <p className="text-xs text-muted-foreground mb-2">Season:</p>
                        <p className="font-semibold text-sm">{zone.season}</p>
                      </div>
                      <div className="bg-slate-800/50 rounded p-3">
                        <p className="text-xs text-muted-foreground mb-2">Typical Intensity:</p>
                        <p className="font-semibold text-sm">{zone.intensity}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground mb-2">Affected States/Regions:</p>
                      <div className="flex flex-wrap gap-2">
                        {zone.states.map((state, stateIdx) => (
                          <span key={stateIdx} className="text-xs bg-accent/20 text-accent px-2 py-1 rounded">
                            {state}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Flood-Prone Regions */}
        <div>
          <h2 className="text-3xl font-bold mb-6 flex items-center gap-2">
            <Waves className="w-8 h-8 text-primary" />
            Flood-Prone Regions
          </h2>

          <div className="grid md:grid-cols-2 gap-4">
            <Card className="bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="text-lg">River Basins at Risk</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>Brahmaputra (Assam, Meghalaya, Arunachal Pradesh)</p>
                <p>Ganga (Uttar Pradesh, Bihar, West Bengal)</p>
                <p>Beas & Sutlej (Punjab, Himachal Pradesh)</p>
                <p>Yamuna (Delhi, Uttar Pradesh)</p>
                <p>Mahanadi (Odisha, Chhattisgarh)</p>
                <p>Godavari (Andhra Pradesh, Maharashtra, Telangana)</p>
                <p>Krishna (Karnataka, Andhra Pradesh, Telangana)</p>
              </CardContent>
            </Card>

            <Card className="bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="text-lg">Flood-Prone States</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>Assam - Annual monsoon flooding</p>
                <p>Bihar - Frequent riverine floods</p>
                <p>Uttar Pradesh - Ganga & tributaries</p>
                <p>West Bengal - Monsoon & flash floods</p>
                <p>Odisha - River and storm surge</p>
                <p>Maharashtra - Western coast floods</p>
                <p>Kerala - Monsoon intensity</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Landslide Zones */}
        <div>
          <h2 className="text-3xl font-bold mb-6 flex items-center gap-2">
            <Mountain className="w-8 h-8 text-primary" />
            Landslide-Prone Regions
          </h2>

          <Card className="bg-card/50 border-border/50">
            <CardContent className="pt-6">
              <div className="space-y-3">
                <p className="text-sm">
                  Landslides are common in the following mountainous and hilly regions, particularly during monsoon seasons:
                </p>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="font-semibold text-sm mb-2">Himalayan Region:</p>
                    <ul className="text-sm space-y-1 text-muted-foreground">
                      <li>- Himachal Pradesh</li>
                      <li>- Uttarakhand</li>
                      <li>- Jammu & Kashmir</li>
                      <li>- Sikkim</li>
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <p className="font-semibold text-sm mb-2">Western Ghats:</p>
                    <ul className="text-sm space-y-1 text-muted-foreground">
                      <li>- Kerala</li>
                      <li>- Tamil Nadu</li>
                      <li>- Karnataka</li>
                      <li>- Maharashtra</li>
                    </ul>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="font-semibold text-sm mb-2">North-Eastern States:</p>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>- Arunachal Pradesh, Meghalaya, Manipur, Mizoram, Nagaland, Tripura</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Data Sources */}
        <Card className="bg-blue-500/10 border-blue-500/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Data Sources
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>Bureau of Indian Standards (IS 1893) - Seismic Zone Classification</p>
            <p>Indian Meteorological Department (IMD) - Cyclone and Weather Data</p>
            <p>Geological Survey of India (GSI) - Geological and Landslide Data</p>
            <p>USGS Earthquake Hazards Program - Seismic Data</p>
            <p>National Remote Sensing Agency (NRSA) - Land and Flood Monitoring</p>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
