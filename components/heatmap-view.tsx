'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ScatterChart, Scatter } from 'recharts';

const heatmapData = [
  { state: 'Odisha', risk: 9.2, disasters: 312, population: 4.2, vulnerability: 92 },
  { state: 'West Bengal', risk: 8.7, disasters: 245, population: 9.1, vulnerability: 87 },
  { state: 'Bihar', risk: 8.8, disasters: 289, population: 10.3, vulnerability: 88 },
  { state: 'Assam', risk: 8.9, disasters: 234, population: 3.1, vulnerability: 89 },
  { state: 'Uttar Pradesh', risk: 8.8, disasters: 267, population: 19.9, vulnerability: 88 },
  { state: 'Tamil Nadu', risk: 8.5, disasters: 203, population: 7.2, vulnerability: 85 },
  { state: 'Maharashtra', risk: 8.4, disasters: 201, population: 11.2, vulnerability: 84 },
  { state: 'Kerala', risk: 8.6, disasters: 198, population: 3.3, vulnerability: 86 },
  { state: 'Uttarakhand', risk: 8.6, disasters: 156, population: 1.0, vulnerability: 86 },
  { state: 'Himachal Pradesh', risk: 8.1, disasters: 142, population: 0.7, vulnerability: 81 },
];

const riskZones = [
  { name: 'Coastal Plains', risk: 95, incidents: 389, color: '#dc2626' },
  { name: 'River Basins', risk: 87, incidents: 334, color: '#f97316' },
  { name: 'Mountainous Regions', risk: 82, incidents: 289, color: '#f59e0b' },
  { name: 'Seismic Zones', risk: 78, incidents: 245, color: '#eab308' },
  { name: 'Arid Regions', risk: 65, incidents: 156, color: '#84cc16' },
  { name: 'Urban Areas', risk: 72, incidents: 201, color: '#22c55e' },
];

export default function HeatmapView() {
  return (
    <div className="space-y-6">
      {/* Geographic Heatmap */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle>Disaster Risk Zones</CardTitle>
          <CardDescription>Geographic distribution of risk areas across India</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative w-full h-96 bg-gradient-to-br from-card to-muted rounded-lg overflow-hidden border border-border">
            {/* Heatmap visualization */}
            <svg className="w-full h-full" viewBox="0 0 800 600">
              {/* India map with risk zones */}
              <defs>
                <radialGradient id="riskGradient1" cx="30%" cy="40%">
                  <stop offset="0%" stopColor="rgba(220, 38, 38, 0.6)" />
                  <stop offset="100%" stopColor="rgba(220, 38, 38, 0.1)" />
                </radialGradient>
                <radialGradient id="riskGradient2" cx="60%" cy="30%">
                  <stop offset="0%" stopColor="rgba(249, 115, 22, 0.5)" />
                  <stop offset="100%" stopColor="rgba(249, 115, 22, 0.05)" />
                </radialGradient>
                <radialGradient id="riskGradient3" cx="50%" cy="80%">
                  <stop offset="0%" stopColor="rgba(34, 197, 94, 0.4)" />
                  <stop offset="100%" stopColor="rgba(34, 197, 94, 0.05)" />
                </radialGradient>
              </defs>

              {/* Risk zones */}
              <circle cx="250" cy="200" r="120" fill="url(#riskGradient1)" />
              <circle cx="600" cy="150" r="100" fill="url(#riskGradient2)" />
              <circle cx="400" cy="500" r="100" fill="url(#riskGradient3)" />

              {/* Risk labels */}
              <text x="250" y="200" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold" opacity="0.9">
                CRITICAL
              </text>
              <text x="600" y="150" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold" opacity="0.8">
                HIGH
              </text>
              <text x="400" y="500" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold" opacity="0.8">
                MEDIUM
              </text>
            </svg>

            {/* Legend */}
            <div className="absolute top-4 right-4 bg-card/95 backdrop-blur border border-border rounded-lg p-3 space-y-2">
              <p className="text-xs font-semibold mb-2">Risk Scale</p>
              {[
                { label: 'Critical', color: '#dc2626', range: '80-100' },
                { label: 'High', color: '#f97316', range: '60-79' },
                { label: 'Medium', color: '#f59e0b', range: '40-59' },
                { label: 'Low', color: '#22c55e', range: '20-39' },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-2 text-xs">
                  <div
                    className="w-3 h-3 rounded"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{item.label} ({item.range})</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Risk Zone Analysis */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle>Risk Zone Analysis</CardTitle>
          <CardDescription>Regional vulnerability assessment</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={riskZones}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" angle={-45} textAnchor="end" height={100} />
              <YAxis stroke="rgba(255,255,255,0.5)" />
              <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid rgba(255,255,255,0.2)' }} />
              <Bar dataKey="risk" fill="#ef4444" name="Risk Score" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* State-wise Heatmap */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle>State-wise Vulnerability Heatmap</CardTitle>
          <CardDescription>Risk assessment by population and incident frequency</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis type="number" dataKey="disasters" name="Incidents" stroke="rgba(255,255,255,0.5)" />
              <YAxis type="number" dataKey="population" name="Population (M)" stroke="rgba(255,255,255,0.5)" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid rgba(255,255,255,0.2)' }}
                cursor={{ strokeDasharray: '3 3' }}
                labelFormatter={(label) => `State: ${label}`}
              />
              <Legend />
              <Scatter
                name="States"
                data={heatmapData}
                fill="#8b5cf6"
                shape="circle"
                fillOpacity={0.6}
              />
            </ScatterChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Top Vulnerable States Table */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle>Top 10 Vulnerable States</CardTitle>
          <CardDescription>Ranked by overall disaster risk assessment</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-2">Rank</th>
                  <th className="text-left p-2">State</th>
                  <th className="text-right p-2">Risk Score</th>
                  <th className="text-right p-2">Disasters</th>
                  <th className="text-right p-2">Population (M)</th>
                  <th className="text-right p-2">Vulnerability %</th>
                </tr>
              </thead>
              <tbody>
                {heatmapData.map((row, idx) => (
                  <tr key={row.state} className="border-b border-border/30 hover:bg-muted/20">
                    <td className="p-2 font-semibold">{idx + 1}</td>
                    <td className="p-2">{row.state}</td>
                    <td className="p-2 text-right">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        row.risk >= 8.7 ? 'bg-red-500/20 text-red-400' :
                        row.risk >= 8.4 ? 'bg-orange-500/20 text-orange-400' :
                        'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {row.risk.toFixed(1)}/10
                      </span>
                    </td>
                    <td className="p-2 text-right">{row.disasters}</td>
                    <td className="p-2 text-right">{row.population}M</td>
                    <td className="p-2 text-right font-semibold">{row.vulnerability}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
