'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Calendar, Target, Zap } from 'lucide-react';

const yearlyData = [
  { month: 'Jan', detected: 156, predicted: 145, accuracy: 92.8 },
  { month: 'Feb', detected: 178, predicted: 162, accuracy: 93.1 },
  { month: 'Mar', detected: 203, predicted: 198, accuracy: 93.5 },
  { month: 'Apr', detected: 245, predicted: 238, accuracy: 94.2 },
  { month: 'May', detected: 289, predicted: 276, accuracy: 94.5 },
  { month: 'Jun', detected: 312, predicted: 305, accuracy: 95.1 },
];

const seasonalData = [
  { season: 'Winter (Dec-Feb)', disasters: 434, avgSeverity: 6.8 },
  { season: 'Summer (Mar-May)', disasters: 537, avgSeverity: 7.2 },
  { season: 'Monsoon (Jun-Sep)', disasters: 897, avgSeverity: 8.1 },
  { season: 'Post-Monsoon (Oct-Nov)', disasters: 670, avgSeverity: 7.4 },
];

const disasterTypeStats = [
  { type: 'Flood', count: 878, percentage: 34.6, color: '#3b82f6' },
  { type: 'Cyclone', count: 420, percentage: 16.5, color: '#8b5cf6' },
  { type: 'Earthquake', count: 280, percentage: 11.0, color: '#ec4899' },
  { type: 'Wildfire', count: 420, percentage: 16.5, color: '#f97316' },
  { type: 'Other', count: 540, percentage: 21.4, color: '#eab308' },
];

const modelPerformance = [
  { model: 'CNN Ensemble', precision: 94.5, recall: 92.1, f1: 93.3, auc: 94.8 },
  { model: 'LSTM Time Series', precision: 92.1, recall: 90.8, f1: 91.4, auc: 92.1 },
  { model: 'ResNet Classifier', precision: 91.8, recall: 89.2, f1: 90.5, auc: 91.8 },
];

export default function AnalyticsTab() {
  return (
    <div className="space-y-6">
      {/* Analytics Summary Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <TrendingUp className="h-4 w-4 text-primary" />
              Avg Accuracy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94.1%</div>
            <p className="text-xs text-muted-foreground">3-model ensemble average</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Target className="h-4 w-4 text-accent" />
              Avg False Positive
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5.9%</div>
            <p className="text-xs text-muted-foreground">Compared to validation set</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Zap className="h-4 w-4 text-chart-1" />
              Response Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4.2h</div>
            <p className="text-xs text-muted-foreground">Average to alert authorities</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Calendar className="h-4 w-4 text-chart-4" />
              Data Coverage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">98.7%</div>
            <p className="text-xs text-muted-foreground">Satellite coverage of India</p>
          </CardContent>
        </Card>
      </div>

      {/* Trend Analysis */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle>6-Month Trend Analysis</CardTitle>
          <CardDescription>Detection vs Prediction accuracy improvement</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={yearlyData}>
              <defs>
                <linearGradient id="colorDetected" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1} />
                </linearGradient>
                <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="month" stroke="rgba(255,255,255,0.5)" />
              <YAxis stroke="rgba(255,255,255,0.5)" />
              <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid rgba(255,255,255,0.2)' }} />
              <Legend />
              <Area type="monotone" dataKey="detected" stackId="1" stroke="#3b82f6" fill="url(#colorDetected)" name="Detected" />
              <Area type="monotone" dataKey="predicted" stackId="2" stroke="#8b5cf6" fill="url(#colorPredicted)" name="Predicted" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Seasonal Distribution */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle>Seasonal Disaster Distribution</CardTitle>
          <CardDescription>Incidents and severity by season</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={seasonalData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="season" stroke="rgba(255,255,255,0.5)" />
              <YAxis yAxisId="left" stroke="rgba(255,255,255,0.5)" />
              <YAxis yAxisId="right" orientation="right" stroke="rgba(255,255,255,0.5)" />
              <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid rgba(255,255,255,0.2)' }} />
              <Legend />
              <Bar yAxisId="left" dataKey="disasters" fill="#3b82f6" name="Incidents" />
              <Bar yAxisId="right" dataKey="avgSeverity" fill="#ef4444" name="Avg Severity" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Disaster Type Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle>Disaster Type Distribution</CardTitle>
            <CardDescription>Breakdown of all 2538 incidents</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={disasterTypeStats}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ type, percentage }) => `${type}: ${percentage}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {disasterTypeStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Type Stats Table */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle>Type Statistics</CardTitle>
            <CardDescription>Detailed breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {disasterTypeStats.map(type => (
                <div key={type.type} className="p-3 rounded-lg bg-muted/20 border border-border/30">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: type.color }}
                      />
                      <span className="font-semibold">{type.type}</span>
                    </div>
                    <span className="text-sm font-bold">{type.count}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full"
                      style={{
                        width: `${type.percentage}%`,
                        backgroundColor: type.color,
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{type.percentage}% of total</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ML Model Performance Metrics */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle>ML Model Performance Metrics</CardTitle>
          <CardDescription>Detailed evaluation metrics for each model</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-3">Model</th>
                  <th className="text-center p-3">Precision</th>
                  <th className="text-center p-3">Recall</th>
                  <th className="text-center p-3">F1-Score</th>
                  <th className="text-center p-3">AUC-ROC</th>
                </tr>
              </thead>
              <tbody>
                {modelPerformance.map(model => (
                  <tr key={model.model} className="border-b border-border/30 hover:bg-muted/20">
                    <td className="p-3 font-semibold">{model.model}</td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <div className="w-12 h-6 rounded bg-muted overflow-hidden">
                          <div
                            className="h-full bg-primary"
                            style={{ width: `${model.precision}%` }}
                          />
                        </div>
                        <span className="text-xs">{model.precision}%</span>
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <div className="w-12 h-6 rounded bg-muted overflow-hidden">
                          <div
                            className="h-full bg-accent"
                            style={{ width: `${model.recall}%` }}
                          />
                        </div>
                        <span className="text-xs">{model.recall}%</span>
                      </div>
                    </td>
                    <td className="p-3 text-center font-semibold">{model.f1.toFixed(1)}%</td>
                    <td className="p-3 text-center font-semibold">{model.auc.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Consensus Quality */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle>Multi-Model Consensus Quality</CardTitle>
          <CardDescription>How often do models agree on predictions?</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/30">
              <p className="text-sm font-semibold mb-2">Full Consensus (3/3)</p>
              <div className="text-3xl font-bold text-green-400">67%</div>
              <p className="text-xs text-muted-foreground mt-1">All models agree</p>
            </div>
            <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
              <p className="text-sm font-semibold mb-2">Partial (2/3)</p>
              <div className="text-3xl font-bold text-yellow-400">28%</div>
              <p className="text-xs text-muted-foreground mt-1">Two models agree</p>
            </div>
            <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30">
              <p className="text-sm font-semibold mb-2">Disagreement</p>
              <div className="text-3xl font-bold text-red-400">5%</div>
              <p className="text-xs text-muted-foreground mt-1">No consensus</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
