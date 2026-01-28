'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, AlertCircle, Check, X, Clock, Phone, MapPin, Users } from 'lucide-react';

const alerts = [
  {
    id: 1,
    type: 'Flood',
    location: 'Assam - Brahmaputra Basin',
    state: 'Assam',
    severity: 'Critical',
    status: 'Active',
    createdAt: '2024-02-14 14:32',
    models: {
      consensus: true,
      agreed: ['CNN Ensemble', 'LSTM Time Series'],
      disagreed: [],
      confidence: 94.7,
    },
    affectedPopulation: 234000,
    message: 'Heavy rainfall expected in the next 48 hours. Water levels rising rapidly.',
    actions: ['Evacuation Protocol Activated', 'Relief Centers Opened', 'Emergency Services Alerted'],
    escalated: true,
    escalatedTo: 'District Collector, Odisha',
  },
  {
    id: 2,
    type: 'Cyclone',
    location: 'Bay of Bengal - Coastal AP',
    state: 'Andhra Pradesh',
    severity: 'High',
    status: 'Active',
    createdAt: '2024-02-13 09:15',
    models: {
      consensus: true,
      agreed: ['CNN Ensemble', 'LSTM Time Series', 'ResNet Classifier'],
      disagreed: [],
      confidence: 91.2,
    },
    affectedPopulation: 567000,
    message: 'Cyclonic storm formation detected. Wind speed expected to increase.',
    actions: ['Fishing Ban Issued', 'Port Authority Notified', 'Maritime Alerts Issued'],
    escalated: true,
    escalatedTo: 'Coastal Authority, AP',
  },
  {
    id: 3,
    type: 'Earthquake',
    location: 'Himachal Pradesh - Seismic Zone',
    state: 'Himachal Pradesh',
    severity: 'Medium',
    status: 'Monitoring',
    createdAt: '2024-02-12 16:45',
    models: {
      consensus: false,
      agreed: ['CNN Ensemble', 'LSTM Time Series'],
      disagreed: ['ResNet Classifier'],
      confidence: 87.3,
    },
    affectedPopulation: 89000,
    message: 'Increased seismic activity detected in the region. Monitoring in progress.',
    actions: ['Structural Inspections', 'Public Advisory Issued', 'Continuous Monitoring'],
    escalated: false,
    escalatedTo: null,
  },
  {
    id: 4,
    type: 'Wildfire',
    location: 'Karnataka - Western Ghats',
    state: 'Karnataka',
    severity: 'High',
    status: 'Active',
    createdAt: '2024-02-11 10:20',
    models: {
      consensus: true,
      agreed: ['CNN Ensemble', 'ResNet Classifier'],
      disagreed: [],
      confidence: 89.5,
    },
    affectedPopulation: 45000,
    message: 'Dry weather conditions favoring wildfire spread. Multiple hotspots detected.',
    actions: ['Fire Departments Mobilized', 'Forest Patrols Increased', 'Public Evacuation Notice'],
    escalated: true,
    escalatedTo: 'Forest Department, Karnataka',
  },
];

const getSeverityIcon = (severity: string) => {
  switch (severity) {
    case 'Critical':
      return <AlertTriangle className="h-5 w-5 text-red-500" />;
    case 'High':
      return <AlertCircle className="h-5 w-5 text-orange-500" />;
    case 'Medium':
      return <Clock className="h-5 w-5 text-yellow-500" />;
    default:
      return <Check className="h-5 w-5 text-green-500" />;
  }
};

const getSeverityBg = (severity: string) => {
  switch (severity) {
    case 'Critical':
      return 'bg-red-500/20 border-red-500 text-red-400';
    case 'High':
      return 'bg-orange-500/20 border-orange-500 text-orange-400';
    case 'Medium':
      return 'bg-yellow-500/20 border-yellow-500 text-yellow-400';
    default:
      return 'bg-green-500/20 border-green-500 text-green-400';
  }
};

export default function AlertsTab() {
  const [selectedAlert, setSelectedAlert] = useState(alerts[0]);
  const [filter, setFilter] = useState<'all' | 'active' | 'consensus'>('all');

  const filtered = alerts.filter(a => {
    if (filter === 'active') return a.status === 'Active';
    if (filter === 'consensus') return a.models.consensus;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Alert Summary */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              Critical Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{alerts.filter(a => a.severity === 'Critical').length}</div>
            <p className="text-xs text-muted-foreground">Require immediate action</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Check className="h-4 w-4 text-green-500" />
              Consensus Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{alerts.filter(a => a.models.consensus).length}</div>
            <p className="text-xs text-muted-foreground">All models agree</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Users className="h-4 w-4 text-blue-500" />
              Total at Risk
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(alerts.reduce((a, b) => a + b.affectedPopulation, 0) / 1000000).toFixed(1)}M</div>
            <p className="text-xs text-muted-foreground">Estimated population</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium">
              <Phone className="h-4 w-4 text-purple-500" />
              Escalated
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{alerts.filter(a => a.escalated).length}</div>
            <p className="text-xs text-muted-foreground">To authorities</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {[
          { label: 'All Alerts', value: 'all' },
          { label: 'Active Only', value: 'active' },
          { label: 'Consensus Only', value: 'consensus' },
        ].map(tab => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value as any)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === tab.value
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Alerts List */}
      <div className="grid grid-cols-1 gap-4">
        {filtered.map(alert => (
          <Card
            key={alert.id}
            className={`bg-card/50 border-border/50 cursor-pointer transition-all hover:border-primary/50 ${
              selectedAlert.id === alert.id ? 'border-primary bg-primary/5' : ''
            }`}
            onClick={() => setSelectedAlert(alert)}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  {getSeverityIcon(alert.severity)}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-foreground">{alert.type} Alert</h3>
                      <Badge variant="outline" className={getSeverityBg(alert.severity)}>
                        {alert.severity}
                      </Badge>
                      {alert.models.consensus && (
                        <Badge variant="outline" className="bg-green-500/20 border-green-500 text-green-400 text-xs">
                          Consensus ✓
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {alert.location}
                    </p>
                    <p className="text-sm text-foreground mt-1">{alert.message}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">{alert.createdAt}</p>
                  <Badge variant="outline" className="mt-2">{alert.status}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Selected Alert Details */}
      {selectedAlert && (
        <div className="space-y-6">
          {/* Consensus Information - UNIQUE FEATURE */}
          <Card className="bg-card/50 border-border/50 border-primary/30 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Check className="h-5 w-5 text-green-500" />
                Multi-Model Consensus Analysis
              </CardTitle>
              <CardDescription>This alert was triggered because multiple ML models reached consensus</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                  <p className="text-sm font-semibold mb-3 text-green-400">Models in Agreement ({selectedAlert.models.agreed.length}/3)</p>
                  <ul className="space-y-1">
                    {selectedAlert.models.agreed.map(model => (
                      <li key={model} className="flex items-center gap-2 text-xs">
                        <Check className="h-3 w-3 text-green-500" />
                        <span>{model}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {selectedAlert.models.disagreed.length > 0 && (
                  <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                    <p className="text-sm font-semibold mb-3 text-yellow-400">Models in Disagreement</p>
                    <ul className="space-y-1">
                      {selectedAlert.models.disagreed.map(model => (
                        <li key={model} className="flex items-center gap-2 text-xs">
                          <X className="h-3 w-3 text-yellow-500" />
                          <span>{model}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="p-4 rounded-lg bg-muted/20 border border-border/30">
                <p className="text-sm font-semibold mb-2">Consensus Confidence: {selectedAlert.models.confidence}%</p>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-accent"
                    style={{ width: `${selectedAlert.models.confidence}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  This high consensus score means the prediction is highly reliable and immediate action is recommended.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Affected Areas and Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Affected Population */}
            <Card className="bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Affected Population
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-destructive mb-2">
                  {(selectedAlert.affectedPopulation / 1000).toFixed(0)}K
                </div>
                <p className="text-sm text-muted-foreground">Estimated number of people at risk</p>
              </CardContent>
            </Card>

            {/* Escalation Status */}
            <Card className="bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  Authority Escalation
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedAlert.escalated ? (
                  <div>
                    <Badge className="bg-green-500/20 text-green-400 border-green-500">Escalated ✓</Badge>
                    <p className="text-sm text-muted-foreground mt-2">To: {selectedAlert.escalatedTo}</p>
                  </div>
                ) : (
                  <div>
                    <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500">In Review</Badge>
                    <p className="text-sm text-muted-foreground mt-2">Awaiting authority decision</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recommended Actions */}
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-base">Recommended Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {selectedAlert.actions.map((action, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-muted/20 border border-border/30">
                    <Check className="h-4 w-4 text-primary flex-shrink-0" />
                    <span className="text-sm">{action}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
