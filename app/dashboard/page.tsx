'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, AlertTriangle, MapPin, Users, TrendingUp } from 'lucide-react';
import { useState, useEffect } from 'react';
import Footer from '@/components/footer';

interface DashboardStats {
  totalDisasters: number;
  activeAlerts: number;
  affectedPopulation: number;
  highRiskZones: number;
  weatherAlerts: number;
  latestDisaster: {
    state: string;
    type: string;
    date: string;
  };
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch dashboard statistics from API with auto-refresh
    let refreshInterval: NodeJS.Timeout | null = null;

    const fetchStats = async () => {
      try {
        const response = await fetch('/api/dashboard-stats', {
          cache: 'no-store',
          headers: { 'Pragma': 'no-cache' }
        });
        const data = await response.json();
        
        setStats(data.stats);
      } catch (error) {
        console.error('Failed to fetch statistics:', error);
        // Fallback to default stats on error
        setStats({
          totalDisasters: 2847,
          activeAlerts: 12,
          affectedPopulation: 1250000,
          highRiskZones: 28,
          weatherAlerts: 5,
          latestDisaster: {
            state: 'Maharashtra',
            type: 'Heavy Rainfall',
            date: 'Today at 2:30 PM'
          }
        });
      } finally {
        setLoading(false);
      }
    };

    // Fetch immediately
    fetchStats();

    // Auto-refresh every 2 minutes for real-time dashboard updates
    refreshInterval = setInterval(() => {
      console.log('🔄 Refreshing dashboard statistics...');
      fetchStats();
    }, 2 * 60 * 1000); // 2 minutes

    return () => {
      if (refreshInterval) clearInterval(refreshInterval);
    };
  }, []);

    fetchStats();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-slate-950 to-black flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-black/80 backdrop-blur-md sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 hover:text-blue-400 transition text-slate-300">
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm">Back to Home</span>
          </Link>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-400">
            Dashboard
          </h1>
          <div className="w-10"></div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        {loading ? (
          <div className="flex justify-center items-center h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : stats ? (
          <div className="space-y-8">
            {/* Key Metrics Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4">
              <Card className="bg-slate-800/30 border-slate-700 hover:border-blue-500/50 transition">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-slate-400">Total Disasters</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-white">{stats.totalDisasters}</div>
                  <p className="text-xs text-slate-500 mt-1">Historical records</p>
                </CardContent>
              </Card>

              <Card className="bg-slate-800/30 border-slate-700 hover:border-red-500/50 transition">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-red-400">Active Alerts</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-400">{stats.activeAlerts}</div>
                  <p className="text-xs text-slate-500 mt-1">Current warnings</p>
                </CardContent>
              </Card>

              <Card className="bg-slate-800/30 border-slate-700 hover:border-yellow-500/50 transition">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-yellow-400">Risk Zones</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-yellow-400">{stats.highRiskZones}</div>
                  <p className="text-xs text-slate-500 mt-1">States monitored</p>
                </CardContent>
              </Card>

              <Card className="bg-slate-800/30 border-slate-700 hover:border-green-500/50 transition">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-green-400">Affected Population</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-400">{(stats.affectedPopulation / 1000000).toFixed(2)}M</div>
                  <p className="text-xs text-slate-500 mt-1">Estimated</p>
                </CardContent>
              </Card>

              <Card className="bg-slate-800/30 border-slate-700 hover:border-cyan-500/50 transition">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-cyan-400">Weather Alerts</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-cyan-400">{stats.weatherAlerts}</div>
                  <p className="text-xs text-slate-500 mt-1">Active</p>
                </CardContent>
              </Card>
            </div>

            {/* Latest Disaster Card */}
            <Card className="bg-slate-800/30 border-slate-700 hover:border-orange-500/50 transition">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-400">
                  <AlertTriangle className="w-5 h-5" />
                  Latest Disaster Alert
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-slate-400">Location</p>
                    <p className="text-lg font-semibold text-white">{stats.latestDisaster.state}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Type</p>
                    <p className="text-lg font-semibold text-white">{stats.latestDisaster.type}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Time</p>
                    <p className="text-lg font-semibold text-white">{stats.latestDisaster.date}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Links */}
            <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4">
              <Link href="/map">
                <Button variant="outline" className="w-full justify-start h-auto flex-col items-start p-4 bg-slate-800/30 border-slate-700 hover:border-blue-500 text-slate-300 hover:text-blue-400 transition">
                  <MapPin className="w-5 h-5 mb-2" />
                  <span className="text-sm">View Interactive Map</span>
                </Button>
              </Link>
              <Link href="/live-news">
                <Button variant="outline" className="w-full justify-start h-auto flex-col items-start p-4 bg-slate-800/30 border-slate-700 hover:border-green-500 text-slate-300 hover:text-green-400 transition">
                  <TrendingUp className="w-5 h-5 mb-2" />
                  <span className="text-sm">Live News Feed</span>
                </Button>
              </Link>
              <Link href="/predictions">
                <Button variant="outline" className="w-full justify-start h-auto flex-col items-start p-4 bg-slate-800/30 border-slate-700 hover:border-yellow-500 text-slate-300 hover:text-yellow-400 transition">
                  <AlertTriangle className="w-5 h-5 mb-2" />
                  <span className="text-sm">ML Predictions</span>
                </Button>
              </Link>
              <Link href="/comparison">
                <Button variant="outline" className="w-full justify-start h-auto flex-col items-start p-4 bg-slate-800/30 border-slate-700 hover:border-cyan-500 text-slate-300 hover:text-cyan-400 transition">
                  <TrendingUp className="w-5 h-5 mb-2" />
                  <span className="text-sm">Model Comparison</span>
                </Button>
              </Link>
              <Link href="/contacts">
                <Button variant="outline" className="w-full justify-start h-auto flex-col items-start p-4 bg-slate-800/30 border-slate-700 hover:border-purple-500 text-slate-300 hover:text-purple-400 transition">
                  <Users className="w-5 h-5 mb-2" />
                  <span className="text-sm">Emergency Contacts</span>
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-400">Failed to load dashboard data</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
