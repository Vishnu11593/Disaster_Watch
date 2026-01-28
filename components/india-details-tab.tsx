'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Activity, AlertTriangle, Zap, Cloud } from 'lucide-react';

const indianStates = [
  { name: 'Odisha', code: 'OD', disasters: 312, severity: 9.2, population: 4.2, vulnerability: 92 },
  { name: 'West Bengal', code: 'WB', disasters: 245, severity: 8.7, population: 9.1, vulnerability: 87 },
  { name: 'Bihar', code: 'BR', disasters: 289, severity: 8.8, population: 10.3, vulnerability: 88 },
  { name: 'Assam', code: 'AS', disasters: 234, severity: 8.9, population: 3.1, vulnerability: 89 },
  { name: 'Uttar Pradesh', code: 'UP', disasters: 267, severity: 8.8, population: 19.9, vulnerability: 88 },
  { name: 'Tamil Nadu', code: 'TN', disasters: 203, severity: 8.5, population: 7.2, vulnerability: 85 },
  { name: 'Maharashtra', code: 'MH', disasters: 201, severity: 8.4, population: 11.2, vulnerability: 84 },
  { name: 'Kerala', code: 'KL', disasters: 198, severity: 8.6, population: 3.3, vulnerability: 86 },
  { name: 'Uttarakhand', code: 'UT', disasters: 156, severity: 8.6, population: 1.0, vulnerability: 86 },
  { name: 'Himachal Pradesh', code: 'HP', disasters: 142, severity: 8.1, population: 0.7, vulnerability: 81 },
];

const seismicZones = [
  { zone: 'Zone I', category: 'Low Seismic Risk', states: 'Parts of Rajasthan, Gujarat, Punjab', magnitude: '<5.0' },
  { zone: 'Zone II', category: 'Low-Moderate Risk', states: 'Parts of HP, MP, Karnataka', magnitude: '5.0-6.0' },
  { zone: 'Zone III', category: 'Moderate Risk', states: 'Delhi, UP, Bihar, Assam', magnitude: '6.0-7.0' },
  { zone: 'Zone IV', category: 'High Risk', states: 'Parts of Himalayas, NE India', magnitude: '7.0-8.0' },
  { zone: 'Zone V', category: 'Very High Risk', states: 'Kashmir, Assam, Andaman', magnitude: '>8.0' },
];

const weatherPatterns = [
  { month: 'Jan', rainfall: 25, temp: 22, humidity: 65, wind: 12 },
  { month: 'Feb', rainfall: 18, temp: 25, humidity: 60, wind: 14 },
  { month: 'Mar', rainfall: 28, temp: 32, humidity: 55, wind: 18 },
  { month: 'Apr', rainfall: 35, temp: 36, humidity: 50, wind: 20 },
  { month: 'May', rainfall: 65, temp: 38, humidity: 58, wind: 25 },
  { month: 'Jun', rainfall: 150, temp: 32, humidity: 85, wind: 30 },
];

const coastalZones = [
  { region: 'Eastern Coast', length: '2500 km', tcCount: 'High Frequency', states: 'Odisha, WB, AP, TN' },
  { region: 'Western Coast', length: '1500 km', tcCount: 'Medium Frequency', states: 'Gujarat, Maharashtra, Karnataka' },
  { region: 'Andaman & Nicobar', length: '1900 km', tcCount: 'Very High Frequency', states: 'A&N Islands' },
  { region: 'Lakshadweep', length: '400 km', tcCount: 'High Frequency', states: 'Lakshadweep' },
];

export default function IndiaDetailsTab() {
  const [selectedState, setSelectedState] = useState(indianStates[0]);

  return (
    <div className="space-y-6">
      {/* Geographic Overview */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle>India - Geographic & Disaster Profile</CardTitle>
          <CardDescription>Comprehensive analysis of disaster-prone regions across India</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-3 rounded-lg bg-muted/20 border border-border/30">
              <p className="text-xs text-muted-foreground mb-1">Total Area</p>
              <p className="text-lg font-semibold">3.28M km²</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/20 border border-border/30">
              <p className="text-xs text-muted-foreground mb-1">Population</p>
              <p className="text-lg font-semibold">1.4B+</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/20 border border-border/30">
              <p className="text-xs text-muted-foreground mb-1">States/UTs</p>
              <p className="text-lg font-semibold">28+8</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/20 border border-border/30">
              <p className="text-xs text-muted-foreground mb-1">Monitoring Points</p>
              <p className="text-lg font-semibold">500+</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* State-wise Analysis */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle>State-wise Disaster Analysis</CardTitle>
          <CardDescription>Top 10 most disaster-prone states</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={indianStates}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="code" stroke="rgba(255,255,255,0.5)" />
              <YAxis yAxisId="left" stroke="rgba(255,255,255,0.5)" />
              <YAxis yAxisId="right" orientation="right" stroke="rgba(255,255,255,0.5)" />
              <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid rgba(255,255,255,0.2)' }} />
              <Legend />
              <Bar yAxisId="left" dataKey="disasters" fill="#3b82f6" name="Incidents" />
              <Bar yAxisId="right" dataKey="severity" fill="#ef4444" name="Avg Severity" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* State Selection Table */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle>Detailed State Information</CardTitle>
          <CardDescription>Click on a state to view detailed analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto mb-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-2">State</th>
                  <th className="text-right p-2">Incidents</th>
                  <th className="text-right p-2">Severity</th>
                  <th className="text-right p-2">Population (M)</th>
                  <th className="text-right p-2">Vulnerability %</th>
                </tr>
              </thead>
              <tbody>
                {indianStates.map(state => (
                  <tr
                    key={state.code}
                    onClick={() => setSelectedState(state)}
                    className={`border-b border-border/30 hover:bg-muted/20 cursor-pointer transition-colors ${
                      selectedState.code === state.code ? 'bg-primary/10 border-primary/50' : ''
                    }`}
                  >
                    <td className="p-2 font-semibold">{state.name}</td>
                    <td className="p-2 text-right">{state.disasters}</td>
                    <td className="p-2 text-right">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        state.severity >= 8.7 ? 'bg-red-500/20 text-red-400' :
                        state.severity >= 8.4 ? 'bg-orange-500/20 text-orange-400' :
                        'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {state.severity.toFixed(1)}/10
                      </span>
                    </td>
                    <td className="p-2 text-right">{state.population}M</td>
                    <td className="p-2 text-right font-semibold">{state.vulnerability}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Selected State Details */}
          {selectedState && (
            <div className="p-4 rounded-lg bg-primary/10 border border-primary/30">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">State</p>
                  <p className="text-lg font-semibold">{selectedState.name}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Total Disasters</p>
                  <p className="text-lg font-semibold text-blue-400">{selectedState.disasters}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Risk Score</p>
                  <p className="text-lg font-semibold text-red-400">{selectedState.severity}/10</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">At Risk</p>
                  <p className="text-lg font-semibold">{(selectedState.population * selectedState.vulnerability / 100).toFixed(2)}M</p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Seismic Zones */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Seismic Zones Classification
          </CardTitle>
          <CardDescription>Indian Standard IS 1893 Seismic Zoning Map</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {seismicZones.map(zone => (
              <div key={zone.zone} className="p-3 rounded-lg bg-muted/20 border border-border/30">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold">{zone.zone} - {zone.category}</p>
                    <p className="text-xs text-muted-foreground">States: {zone.states}</p>
                  </div>
                  <Badge variant="outline" className="text-xs">Mag: {zone.magnitude}</Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Coastal Zones */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cloud className="h-5 w-5" />
            Coastal Cyclone Zones
          </CardTitle>
          <CardDescription>Tropical Cyclone prone coastal regions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-2">Coastal Region</th>
                  <th className="text-center p-2">Coastline Length</th>
                  <th className="text-center p-2">Cyclone Frequency</th>
                  <th className="text-center p-2">States</th>
                </tr>
              </thead>
              <tbody>
                {coastalZones.map(zone => (
                  <tr key={zone.region} className="border-b border-border/30 hover:bg-muted/20">
                    <td className="p-2 font-semibold">{zone.region}</td>
                    <td className="p-2 text-center">{zone.length}</td>
                    <td className="p-2 text-center">
                      <Badge variant="outline" className={
                        zone.tcCount === 'Very High Frequency' ? 'bg-red-500/20 text-red-400' :
                        zone.tcCount === 'High Frequency' ? 'bg-orange-500/20 text-orange-400' :
                        'bg-yellow-500/20 text-yellow-400'
                      }>
                        {zone.tcCount}
                      </Badge>
                    </td>
                    <td className="p-2 text-center text-xs">{zone.states}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Seasonal Weather Patterns */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Annual Weather Pattern
          </CardTitle>
          <CardDescription>Rainfall, temperature, and wind patterns across seasons</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={weatherPatterns}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="month" stroke="rgba(255,255,255,0.5)" />
              <YAxis stroke="rgba(255,255,255,0.5)" />
              <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid rgba(255,255,255,0.2)' }} />
              <Legend />
              <Line type="monotone" dataKey="rainfall" stroke="#3b82f6" name="Rainfall (mm)" strokeWidth={2} />
              <Line type="monotone" dataKey="temp" stroke="#f97316" name="Temp (°C)" strokeWidth={2} />
              <Line type="monotone" dataKey="humidity" stroke="#8b5cf6" name="Humidity (%)" strokeWidth={2} />
              <Line type="monotone" dataKey="wind" stroke="#ec4899" name="Wind Speed (km/h)" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Key Disaster Seasons */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { season: 'Winter', period: 'Dec-Feb', primary: 'Cold Waves', secondary: 'Frost' },
          { season: 'Summer', period: 'Mar-May', primary: 'Heat Waves', secondary: 'Droughts' },
          { season: 'Monsoon', period: 'Jun-Sep', primary: 'Heavy Rain', secondary: 'Floods' },
          { season: 'Post-Monsoon', period: 'Oct-Nov', primary: 'Cyclones', secondary: 'Landslides' },
        ].map(season => (
          <Card key={season.season} className="bg-card/50 border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{season.season}</CardTitle>
              <CardDescription className="text-xs">{season.period}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div>
                <p className="text-xs text-muted-foreground">Primary Risk</p>
                <p className="font-semibold">{season.primary}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Secondary Risk</p>
                <p className="font-semibold text-sm">{season.secondary}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
