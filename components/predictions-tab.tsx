'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

const predictions = [
  {
    id: 1,
    type: 'Flood',
    location: 'Assam - Brahmaputra Basin',
    riskLevel: 'Critical',
    confidence: 94.5,
    predictedDate: '2024-02-15',
    affectedPopulation: 234000,
    models: {
      cnn: { prediction: 'Critical', confidence: 95.2 },
      lstm: { prediction: 'Critical', confidence: 94.8 },
      resnet: { prediction: 'High', confidence: 93.1 },
    },
    consensus: true,
    consensusConfidence: 94.7,
    features: [
      { name: 'Rainfall', value: 185, weight: 0.35, contribution: 'High' },
      { name: 'Water Level', value: 8.2, weight: 0.25, contribution: 'High' },
      { name: 'Historical Data', value: 92, weight: 0.20, contribution: 'Medium' },
      { name: 'Humidity', value: 89, weight: 0.15, contribution: 'Medium' },
      { name: 'Wind Speed', value: 35, weight: 0.05, contribution: 'Low' },
    ],
  },
  {
    id: 2,
    type: 'Cyclone',
    location: 'Bay of Bengal - Coastal AP',
    riskLevel: 'High',
    confidence: 91.2,
    predictedDate: '2024-03-10',
    affectedPopulation: 567000,
    models: {
      cnn: { prediction: 'High', confidence: 92.1 },
      lstm: { prediction: 'High', confidence: 90.8 },
      resnet: { prediction: 'High', confidence: 90.7 },
    },
    consensus: true,
    consensusConfidence: 91.2,
    features: [
      { name: 'SST', value: 28.5, weight: 0.35, contribution: 'High' },
      { name: 'Wind Shear', value: 12, weight: 0.25, contribution: 'High' },
      { name: 'Pressure', value: 998.2, weight: 0.20, contribution: 'Medium' },
      { name: 'Humidity', value: 85, weight: 0.15, contribution: 'Medium' },
      { name: 'Temperature', value: 32, weight: 0.05, contribution: 'Low' },
    ],
  },
  {
    id: 3,
    type: 'Earthquake',
    location: 'Himachal Pradesh - Seismic Zone',
    riskLevel: 'Medium',
    confidence: 87.3,
    predictedDate: '2024-04-05',
    affectedPopulation: 89000,
    models: {
      cnn: { prediction: 'Medium', confidence: 88.1 },
      lstm: { prediction: 'Medium', confidence: 86.9 },
      resnet: { prediction: 'Low', confidence: 86.9 },
    },
    consensus: false,
    consensusConfidence: 87.3,
    features: [
      { name: 'Seismic Activity', value: 6.8, weight: 0.35, contribution: 'High' },
      { name: 'P-wave Detection', value: 89, weight: 0.25, contribution: 'High' },
      { name: 'Fault Movement', value: 7.2, weight: 0.20, contribution: 'Medium' },
      { name: 'Ground Motion', value: 4.5, weight: 0.15, contribution: 'Medium' },
      { name: 'Depth', value: 45, weight: 0.05, contribution: 'Low' },
    ],
  },
];

export default function PredictionsTab() {
  const [selectedPrediction, setSelectedPrediction] = useState(predictions[0]);

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Critical': return 'bg-red-500/20 border-red-500 text-red-400';
      case 'High': return 'bg-orange-500/20 border-orange-500 text-orange-400';
      case 'Medium': return 'bg-yellow-500/20 border-yellow-500 text-yellow-400';
      case 'Low': return 'bg-green-500/20 border-green-500 text-green-400';
      default: return 'bg-gray-500/20 border-gray-500 text-gray-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Prediction Summary */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {predictions.map(pred => (
          <Card
            key={pred.id}
            className={`bg-card/50 border-border/50 cursor-pointer transition-all hover:border-primary ${
              selectedPrediction.id === pred.id ? 'border-primary bg-primary/5' : ''
            }`}
            onClick={() => setSelectedPrediction(pred)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{pred.type}</CardTitle>
                <Badge
                  variant="outline"
                  className={getRiskColor(pred.riskLevel)}
                >
                  {pred.riskLevel}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-xs text-muted-foreground">{pred.location}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs">Confidence:</span>
                <span className="text-sm font-semibold">{pred.confidence}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs">Consensus:</span>
                <Badge variant="outline" className={`text-xs ${pred.consensus ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                  {pred.consensus ? 'Reached' : 'Partial'}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detailed Prediction View */}
      {selectedPrediction && (
        <div className="space-y-6">
          {/* Main Prediction Card */}
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{selectedPrediction.type} Prediction</CardTitle>
                  <CardDescription>{selectedPrediction.location}</CardDescription>
                </div>
                <Badge
                  variant="outline"
                  className={`text-lg px-4 py-2 ${getRiskColor(selectedPrediction.riskLevel)}`}
                >
                  {selectedPrediction.riskLevel}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Predicted Date</p>
                  <p className="text-sm font-semibold">{selectedPrediction.predictedDate}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Overall Confidence</p>
                  <p className="text-sm font-semibold">{selectedPrediction.confidence}%</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Affected Population</p>
                  <p className="text-sm font-semibold">{(selectedPrediction.affectedPopulation / 1000).toFixed(0)}K</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Consensus Status</p>
                  <p className={`text-sm font-semibold ${selectedPrediction.consensus ? 'text-green-400' : 'text-yellow-400'}`}>
                    {selectedPrediction.consensus ? 'All Models Agree' : 'Partial'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Model Comparison */}
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle>Multi-Model Consensus Analysis</CardTitle>
              <CardDescription>Individual model predictions and consensus decision</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { name: 'CNN Ensemble', key: 'cnn', color: '#8b5cf6' },
                  { name: 'LSTM Time Series', key: 'lstm', color: '#3b82f6' },
                  { name: 'ResNet Classifier', key: 'resnet', color: '#ec4899' },
                ].map(model => {
                  const modelData = selectedPrediction.models[model.key as keyof typeof selectedPrediction.models];
                  return (
                    <div key={model.key} className="p-4 rounded-lg bg-muted/20 border border-border/30">
                      <p className="text-sm font-semibold mb-3">{model.name}</p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs">Prediction:</span>
                          <Badge variant="outline" className="text-xs">{modelData.prediction}</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs">Confidence:</span>
                          <span className="text-xs font-semibold">{modelData.confidence}%</span>
                        </div>
                        <div className="mt-3 h-2 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full"
                            style={{
                              width: `${modelData.confidence}%`,
                              backgroundColor: model.color,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Consensus Badge */}
              <div className={`p-4 rounded-lg border ${
                selectedPrediction.consensus
                  ? 'bg-green-500/10 border-green-500/30'
                  : 'bg-yellow-500/10 border-yellow-500/30'
              }`}>
                <p className="text-sm font-semibold mb-2">
                  {selectedPrediction.consensus ? '✓ Consensus Reached' : '⚠ Partial Consensus'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {selectedPrediction.consensus
                    ? 'All 3 models agree on this prediction. Alert threshold triggered.'
                    : '2 out of 3 models agree. Further monitoring recommended.'}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* LIME Explainability */}
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle>LIME Feature Explanations</CardTitle>
              <CardDescription>Which features influenced this prediction most?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={selectedPrediction.features}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" />
                  <YAxis stroke="rgba(255,255,255,0.5)" />
                  <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid rgba(255,255,255,0.2)' }} />
                  <Bar dataKey="weight" fill="#8b5cf6" name="Feature Weight" />
                </BarChart>
              </ResponsiveContainer>

              {/* Feature Details */}
              <div className="space-y-3">
                {selectedPrediction.features.map((feature, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-muted/20 border border-border/30">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="text-sm font-semibold">{feature.name}</p>
                        <p className="text-xs text-muted-foreground">Value: {feature.value}</p>
                      </div>
                      <Badge variant="outline" className="text-xs">{(feature.weight * 100).toFixed(0)}%</Badge>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary to-accent"
                        style={{ width: `${feature.weight * 100}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      {feature.contribution} contribution to prediction
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recommendation */}
          <Card className="bg-card/50 border-border/50 border-primary/30 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                Recommended Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <ul className="space-y-2 text-sm">
                <li className="flex gap-2">
                  <span className="text-primary">•</span>
                  <span>Issue warning to local administration and emergency services</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-primary">•</span>
                  <span>Activate evacuation protocols in identified risk zones</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-primary">•</span>
                  <span>Deploy monitoring equipment to high-risk areas</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-primary">•</span>
                  <span>Coordinate with disaster management authorities</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

import { AlertTriangle } from 'lucide-react';
