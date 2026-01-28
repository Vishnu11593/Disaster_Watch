'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { AlertTriangle, Activity, MapPin, AlertCircle, TrendingUp, Users } from 'lucide-react';

const disasterTypes = [
  { name: 'Flood', value: 878, color: '#3b82f6' },
  { name: 'Cyclone', value: 420, color: '#8b5cf6' },
  { name: 'Earthquake', value: 280, color: '#ec4899' },
  { name: 'Wildfire', value: 420, color: '#f97316' },
  { name: 'Landslide', value: 280, color: '#eab308' },
  { name: 'Drought', value: 280, color: '#ef4444' },
];

const timelineData = [
  { month: 'Jan', count: 156, predictions: 145 },
  { month: 'Feb', count: 178, predictions: 162 },
  { month: 'Mar', count: 203, predictions: 198 },
  { month: 'Apr', count: 245, predictions: 238 },
  { month: 'May', count: 289, predictions: 276 },
  { month: 'Jun', count: 312, predictions: 305 },
];

const stateData = [
  { state: 'Odisha', incidents: 312, severity: 9.2 },
  { state: 'West Bengal', incidents: 245, severity: 8.7 },
  { state: 'Bihar', incidents: 289, severity: 8.8 },
  { state: 'Assam', incidents: 234, severity: 8.9 },
  { state: 'Kerala', incidents: 198, severity: 8.6 },
];

export default function DashboardTab() {
  const [stats, setStats] = useState({
    totalDisasters: 2538,
    activeAlerts: 47,
    affectedPopulation: 2847392,
    economicImpact: 9820000000,
    modelAccuracy: 94.5,
    consensusAlerts: 23,
  });

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <MapPin className="h-4 w-4 text-primary" />
              Total Disasters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalDisasters.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">In 2000+ locations</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              Active Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{stats.activeAlerts}</div>
            <p className="text-xs text-muted-foreground">Requires action</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Users className="h-4 w-4 text-accent" />
              Affected Pop.
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(stats.affectedPopulation / 1000000).toFixed(1)}M</div>
            <p className="text-xs text-muted-foreground">Estimated</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <TrendingUp className="h-4 w-4 text-chart-1" />
              ML Accuracy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.modelAccuracy}%</div>
            <p className="text-xs text-muted-foreground">3-model ensemble</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <AlertCircle className="h-4 w-4 text-primary" />
              Consensus Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.consensusAlerts}</div>
            <p className="text-xs text-muted-foreground">2+ models agree</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Activity className="h-4 w-4 text-chart-4" />
              Econ. Impact
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{(stats.economicImpact / 1000000000).toFixed(1)}B</div>
            <p className="text-xs text-muted-foreground">Total damage</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Disaster Types */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle>Disaster Types Distribution</CardTitle>
            <CardDescription>Breakdown of all detected disasters</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={disasterTypes}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {disasterTypes.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Timeline */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle>6-Month Trend</CardTitle>
            <CardDescription>Detected vs Predicted disasters</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.5)" />
                <YAxis stroke="rgba(255,255,255,0.5)" />
                <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid rgba(255,255,255,0.2)' }} />
                <Legend />
                <Line type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={2} name="Detected" />
                <Line type="monotone" dataKey="predictions" stroke="#3b82f6" strokeWidth={2} name="Predicted" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Most Affected States */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle>Most Affected States</CardTitle>
          <CardDescription>Ranked by incident count and severity</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stateData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="state" stroke="rgba(255,255,255,0.5)" />
              <YAxis yAxisId="left" stroke="rgba(255,255,255,0.5)" />
              <YAxis yAxisId="right" orientation="right" stroke="rgba(255,255,255,0.5)" />
              <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid rgba(255,255,255,0.2)' }} />
              <Legend />
              <Bar yAxisId="left" dataKey="incidents" fill="#3b82f6" name="Incidents" />
              <Bar yAxisId="right" dataKey="severity" fill="#ef4444" name="Avg Severity" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Real-time Statistics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="text-base">Model Performance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">CNN Ensemble</span>
              <span className="text-sm font-semibold">94.5%</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div className="h-full bg-primary" style={{ width: '94.5%' }} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">LSTM Time Series</span>
              <span className="text-sm font-semibold">92.1%</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div className="h-full bg-accent" style={{ width: '92.1%' }} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">ResNet Classifier</span>
              <span className="text-sm font-semibold">91.8%</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div className="h-full bg-chart-1" style={{ width: '91.8%' }} />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="text-base">Consensus Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Critical Consensus</span>
              <span className="text-sm font-semibold text-destructive">23</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">High Agreement</span>
              <span className="text-sm font-semibold text-accent">34</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Medium Consensus</span>
              <span className="text-sm font-semibold text-chart-1">41</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Low Agreement</span>
              <span className="text-sm font-semibold text-muted-foreground">12</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="text-base">Data Quality</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Satellite Coverage</span>
              <span className="text-sm font-semibold">98.2%</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div className="h-full bg-primary" style={{ width: '98.2%' }} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">API Uptime</span>
              <span className="text-sm font-semibold">99.9%</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div className="h-full bg-accent" style={{ width: '99.9%' }} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Data Freshness</span>
              <span className="text-sm font-semibold">97.5%</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div className="h-full bg-chart-1" style={{ width: '97.5%' }} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
