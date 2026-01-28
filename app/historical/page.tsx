'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Search, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import Footer from '@/components/footer';

interface HistoricalDisaster {
  id: number;
  date: string;
  state: string;
  type: string;
  severity: string;
  deaths: number;
  affectedPopulation: number;
  damages: number;
  newsTitle: string;
  newsUrl: string;
  description: string;
}

export default function HistoricalPage() {
  const [loading, setLoading] = useState(true);
  const [disasters, setDisasters] = useState<HistoricalDisaster[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  useEffect(() => {
    // Fetch historical disasters database
    const fetchDisasters = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 1500));
        // Sample historical data - in production, this would come from Supabase
        setDisasters([
          {
            id: 1,
            date: '2024-12-15',
            state: 'Maharashtra',
            type: 'Flood',
            severity: 'High',
            deaths: 23,
            affectedPopulation: 125000,
            damages: 4500000,
            newsTitle: 'Maharashtra Faces Severe Flooding Crisis',
            newsUrl: 'https://example.com/news1',
            description: 'Heavy monsoon rains caused severe flooding in Mumbai and surrounding areas.'
          },
          {
            id: 2,
            date: '2024-11-22',
            state: 'Tamil Nadu',
            type: 'Cyclone',
            severity: 'Critical',
            deaths: 34,
            affectedPopulation: 450000,
            damages: 8700000,
            newsTitle: 'Cyclone Alert for Tamil Nadu Coast',
            newsUrl: 'https://example.com/news2',
            description: 'A severe cyclonic storm affected the Tamil Nadu coast causing widespread damage.'
          },
          {
            id: 3,
            date: '2024-10-18',
            state: 'Uttarakhand',
            type: 'Earthquake',
            severity: 'High',
            deaths: 12,
            affectedPopulation: 85000,
            damages: 2300000,
            newsTitle: 'Earthquake Hits Uttarakhand Region',
            newsUrl: 'https://example.com/news3',
            description: 'A 5.2 magnitude earthquake struck the Kumaon region causing structural damage.'
          },
          {
            id: 4,
            date: '2024-09-10',
            state: 'Kerala',
            type: 'Landslide',
            severity: 'Medium',
            deaths: 8,
            affectedPopulation: 15000,
            damages: 950000,
            newsTitle: 'Landslide in Kerala Hills',
            newsUrl: 'https://example.com/news4',
            description: 'Heavy rainfall triggered landslides in the Western Ghats region of Kerala.'
          },
          {
            id: 5,
            date: '2024-08-05',
            state: 'Assam',
            type: 'Flood',
            severity: 'High',
            deaths: 19,
            affectedPopulation: 280000,
            damages: 3200000,
            newsTitle: 'Brahmaputra Floods Assam',
            newsUrl: 'https://example.com/news5',
            description: 'Annual monsoon flooding of the Brahmaputra River affected multiple districts.'
          },
          {
            id: 6,
            date: '2024-07-12',
            state: 'Himachal Pradesh',
            type: 'Landslide',
            severity: 'Medium',
            deaths: 5,
            affectedPopulation: 8500,
            damages: 650000,
            newsTitle: 'Himachal Hill Landslide',
            newsUrl: 'https://example.com/news6',
            description: 'Landslide blocked roads and damaged residential areas in Himachal Pradesh.'
          },
          {
            id: 7,
            date: '2024-06-20',
            state: 'Rajasthan',
            type: 'Heat Wave',
            severity: 'High',
            deaths: 42,
            affectedPopulation: 1200000,
            damages: 1500000,
            newsTitle: 'Extreme Heat Wave in Rajasthan',
            newsUrl: 'https://example.com/news7',
            description: 'Record-breaking temperatures caused significant health emergency.'
          },
          {
            id: 8,
            date: '2024-05-08',
            state: 'Odisha',
            type: 'Cyclone',
            severity: 'High',
            deaths: 28,
            affectedPopulation: 350000,
            damages: 6800000,
            newsTitle: 'Odisha Cyclone Impact',
            newsUrl: 'https://example.com/news8',
            description: 'Strong cyclonic circulation affected the Odisha coast and coastal areas.'
          },
        ]);
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch historical data:', error);
        setLoading(false);
      }
    };

    fetchDisasters();
  }, []);

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical': return 'bg-red-500/10 text-red-700 border-red-500/20';
      case 'high': return 'bg-orange-500/10 text-orange-700 border-orange-500/20';
      case 'medium': return 'bg-yellow-500/10 text-yellow-700 border-yellow-500/20';
      default: return 'bg-green-500/10 text-green-700 border-green-500/20';
    }
  };

  const filteredDisasters = disasters.filter(disaster => {
    const matchesSearch = disaster.state.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         disaster.newsTitle.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || disaster.type.toLowerCase() === filterType.toLowerCase();
    return matchesSearch && matchesType;
  });

  const disasterTypes = ['all', ...new Set(disasters.map(d => d.type))];

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-slate-950 to-black flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-black/80 backdrop-blur-md sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 hover:text-blue-400 transition text-slate-300">
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm">Back to Home</span>
          </Link>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-400">Historical Disasters Database</h1>
          <div className="w-10"></div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div>
            <Card className="bg-card/50 border-border/50 sticky top-24">
              <CardHeader>
                <CardTitle className="text-lg">Filters</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-semibold mb-2">Disaster Type</p>
                  <div className="space-y-2">
                    {disasterTypes.map((type) => (
                      <button
                        key={type}
                        onClick={() => setFilterType(type)}
                        className={`w-full text-left px-3 py-2 rounded-lg transition text-sm ${
                          filterType === type
                            ? 'bg-primary text-primary-foreground'
                            : 'hover:bg-slate-800'
                        }`}
                      >
                        {type === 'all' ? 'All Types' : type}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-border pt-4">
                  <p className="text-xs text-muted-foreground mb-2">Total Records: {disasters.length}</p>
                  <p className="text-xs text-muted-foreground">Found: {filteredDisasters.length}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Search Bar */}
            <Card className="bg-card/50 border-border/50">
              <CardContent className="pt-6">
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search by state or title..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-border rounded-lg focus:outline-none focus:border-primary"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Disasters List */}
            {loading ? (
              <div className="flex justify-center items-center h-96">
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">Loading disaster records...</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredDisasters.map((disaster) => (
                  <Card key={disaster.id} className="bg-card/50 border-border/50 hover:border-border transition">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-lg">{disaster.state}</h3>
                            <span className={`text-xs px-2 py-1 rounded-full border ${getSeverityColor(disaster.severity)}`}>
                              {disaster.severity}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">{disaster.newsTitle}</p>
                          <p className="text-sm text-muted-foreground mb-4">{disaster.description}</p>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 py-3 border-y border-border/30">
                            <div>
                              <p className="text-xs text-muted-foreground">Type</p>
                              <p className="font-semibold text-sm">{disaster.type}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Date</p>
                              <p className="font-semibold text-sm">{new Date(disaster.date).toLocaleDateString()}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Deaths</p>
                              <p className="font-semibold text-sm text-destructive">{disaster.deaths}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground">Affected</p>
                              <p className="font-semibold text-sm">{(disaster.affectedPopulation / 1000).toFixed(0)}K</p>
                            </div>
                          </div>

                          <a
                            href={disaster.newsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-primary hover:text-primary/80 transition"
                          >
                            Read Full Report →
                          </a>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {filteredDisasters.length === 0 && (
                  <Card className="bg-card/50 border-border/50">
                    <CardContent className="pt-12 pb-12 text-center">
                      <p className="text-muted-foreground">No disasters found matching your criteria</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
