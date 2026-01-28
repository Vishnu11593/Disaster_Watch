'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, AlertCircle, ExternalLink, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import Footer from '@/components/footer';

interface NewsItem {
  id: number;
  title: string;
  source: string;
  published: string;
  url: string;
  disasterType: string;
  location: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  content: string;
}

export default function LiveNewsPage() {
  const [loading, setLoading] = useState(true);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    // Fetch live news data from our API endpoint with auto-refresh
    let refreshInterval: NodeJS.Timeout | null = null;

    const fetchNews = async () => {
      try {
        const response = await fetch('/api/live-news', {
          cache: 'no-store',
          headers: { 'Pragma': 'no-cache' }
        });
        const data = await response.json();
        
        setNews(data.news || []);
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch news:', error);
        setLoading(false);
      }
    };

    // Fetch immediately
    fetchNews();

    // Auto-refresh every 3 minutes for live news updates
    refreshInterval = setInterval(() => {
      console.log('🔄 Refreshing live news feed...');
      fetchNews();
    }, 3 * 60 * 1000); // 3 minutes

    return () => {
      if (refreshInterval) clearInterval(refreshInterval);
    };
  }, []);

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'bg-green-500/10 border-green-500/20 text-green-700';
      case 'negative': return 'bg-red-500/10 border-red-500/20 text-red-700';
      case 'neutral': return 'bg-yellow-500/10 border-yellow-500/20 text-yellow-700';
      default: return 'bg-slate-500/10 border-slate-500/20 text-slate-700';
    }
  };

  const filteredNews = filter === 'all' 
    ? news 
    : news.filter(item => item.disasterType.toLowerCase() === filter.toLowerCase());

  const disasterTypes = ['all', ...new Set(news.map(item => item.disasterType))];

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-slate-950 to-black flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-black/80 backdrop-blur-md sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 hover:text-blue-400 transition text-slate-300">
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm">Back to Home</span>
          </Link>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-400">Live Disaster News Feed</h1>
          <div className="w-10"></div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div>
            <Card className="bg-card/50 border-border/50 sticky top-24">
              <CardHeader>
                <CardTitle className="text-lg">Filters</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {disasterTypes.map((type) => (
                  <button
                    key={type}
                    onClick={() => setFilter(type)}
                    className={`w-full text-left px-3 py-2 rounded-lg transition text-sm ${
                      filter === type
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-slate-800'
                    }`}
                  >
                    {type === 'all' ? 'All News' : type}
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* News List */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="flex justify-center items-center h-96">
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">Fetching latest news from SerpAPI...</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm text-muted-foreground">{filteredNews.length} news items</p>
                  <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
                </div>

                {filteredNews.map((item) => (
                  <Card key={item.id} className="bg-card/50 border-border/50 hover:border-border transition">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <span className={`text-xs px-2 py-1 rounded-full border ${getSentimentColor(item.sentiment)}`}>
                              {item.sentiment.toUpperCase()}
                            </span>
                            <span className="text-xs text-muted-foreground">{item.published}</span>
                          </div>
                          <h3 className="font-semibold text-foreground mb-2 line-clamp-2">{item.title}</h3>
                          <p className="text-sm text-muted-foreground mb-3">{item.content}</p>
                          
                          <div className="flex flex-wrap gap-2 mb-3">
                            <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded">
                              {item.disasterType}
                            </span>
                            <span className="text-xs bg-accent/20 text-accent px-2 py-1 rounded">
                              {item.location}
                            </span>
                            <span className="text-xs text-muted-foreground">{item.source}</span>
                          </div>

                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition"
                          >
                            Read Full Article <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                        <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-1" />
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {filteredNews.length === 0 && (
                  <Card className="bg-card/50 border-border/50">
                    <CardContent className="pt-12 pb-12 text-center">
                      <p className="text-muted-foreground">No news found for this filter</p>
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
