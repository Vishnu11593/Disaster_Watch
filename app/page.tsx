'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, MapPin, TrendingUp, AlertCircle, Newspaper, CreativeCommons as PredictiveAnalytics, Phone, Info, Loader2 } from 'lucide-react';
import Footer from '@/components/footer';

export default function LandingPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2500);
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-black via-slate-900 to-black">
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 rounded-full border-4 border-slate-700 animate-spin border-t-blue-500"></div>
            <div className="absolute inset-2 rounded-full border-2 border-slate-700 opacity-50"></div>
            <AlertCircle className="absolute inset-0 m-auto w-8 h-8 text-blue-400 animate-pulse" />
          </div>
          <p className="text-slate-300 font-semibold text-lg">DisasterWatch Loading</p>
          <p className="text-slate-500 text-sm">Initializing real-time systems...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-slate-950 to-black text-white overflow-hidden flex flex-col">
      {/* Navigation */}
      <nav className="fixed top-0 z-40 w-full bg-black/80 backdrop-blur-md border-b border-slate-800">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg">DisasterWatch</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-8">
            <Link href="#features" className="text-slate-300 hover:text-white transition">Features</Link>
            <Link href="#news" className="text-slate-300 hover:text-white transition">News</Link>
            <Link href="#about" className="text-slate-300 hover:text-white transition">About</Link>
          </div>

          <Link href="/dashboard">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              Launch Dashboard
            </Button>
          </Link>
        </div>
      </nav>

      {/* Main Content Wrapper */}
      <div className="flex-1">
      <section className="pt-32 pb-20 px-4 text-center">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-600">
            AI-Powered Disaster Management
          </h1>
          <p className="text-xl md:text-2xl text-slate-300 mb-8">
            Real-time detection, predictive analytics, and comprehensive disaster management for India
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link href="/dashboard">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white">
                Explore Dashboard <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="/map">
              <Button size="lg" variant="outline" className="border-slate-600 hover:bg-slate-900 bg-transparent">
                View Interactive Map
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-slate-900/50">
        <div className="container mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">Platform Features</h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1: SOS Emergency - Highlighted */}
            <Link href="/sos" className="group md:col-span-2 lg:col-span-1">
              <div className="h-full bg-gradient-to-br from-red-900/50 to-red-950/50 hover:from-red-900 hover:to-red-950 border border-red-700 hover:border-red-500 rounded-xl p-8 transition cursor-pointer ring-2 ring-red-500/30">
                <AlertCircle className="w-12 h-12 text-red-400 mb-4 animate-pulse" />
                <h3 className="text-xl font-bold mb-3">Emergency SOS</h3>
                <p className="text-slate-400 mb-4">Send emergency requests with location, medical condition, and number of people affected. Get help from nearest rescue services.</p>
                <span className="inline-flex items-center text-red-400 group-hover:translate-x-2 transition font-semibold">Send SOS <ArrowRight className="ml-2 w-4 h-4" /></span>
              </div>
            </Link>

            {/* Feature 2: Rescue Resources */}
            <Link href="/rescue-resources" className="group">
              <div className="h-full bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-blue-500 rounded-xl p-8 transition cursor-pointer">
                <MapPin className="w-12 h-12 text-blue-400 mb-4" />
                <h3 className="text-xl font-bold mb-3">Rescue Resources</h3>
                <p className="text-slate-400 mb-4">Find nearby hospitals, rescue centers, and emergency services with maps, contact info, and directions.</p>
                <span className="inline-flex items-center text-blue-400 group-hover:translate-x-2 transition">Find help <ArrowRight className="ml-2 w-4 h-4" /></span>
              </div>
            </Link>

            {/* Feature 3: Interactive Map */}
            <Link href="/map" className="group">
              <div className="h-full bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-blue-500 rounded-xl p-8 transition cursor-pointer">
                <MapPin className="w-12 h-12 text-cyan-400 mb-4" />
                <h3 className="text-xl font-bold mb-3">Interactive Map</h3>
                <p className="text-slate-400 mb-4">Google Maps integration showing disaster zones with real-time markers and detailed state information.</p>
                <span className="inline-flex items-center text-blue-400 group-hover:translate-x-2 transition">Explore <ArrowRight className="ml-2 w-4 h-4" /></span>
              </div>
            </Link>

            {/* Feature 4: Historical Data */}
            <Link href="/historical" className="group">
              <div className="h-full bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-blue-500 rounded-xl p-8 transition cursor-pointer">
                <TrendingUp className="w-12 h-12 text-green-400 mb-4" />
                <h3 className="text-xl font-bold mb-3">Historical Analysis</h3>
                <p className="text-slate-400 mb-4">Comprehensive database of 2000+ disaster records from 2025 with detailed articles and statistics.</p>
                <span className="inline-flex items-center text-blue-400 group-hover:translate-x-2 transition">View <ArrowRight className="ml-2 w-4 h-4" /></span>
              </div>
            </Link>

            {/* Feature 5: Live News */}
            <Link href="/live-news" className="group">
              <div className="h-full bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-blue-500 rounded-xl p-8 transition cursor-pointer">
                <Newspaper className="w-12 h-12 text-yellow-400 mb-4" />
                <h3 className="text-xl font-bold mb-3">Live News Feed</h3>
                <p className="text-slate-400 mb-4">Real-time disaster news via SerpAPI with sentiment analysis and automatic location mapping.</p>
                <span className="inline-flex items-center text-blue-400 group-hover:translate-x-2 transition">Check <ArrowRight className="ml-2 w-4 h-4" /></span>
              </div>
            </Link>

            {/* Feature 6: ML Predictions */}
            <Link href="/predictions" className="group">
              <div className="h-full bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-blue-500 rounded-xl p-8 transition cursor-pointer">
                <TrendingUp className="w-12 h-12 text-purple-400 mb-4" />
                <h3 className="text-xl font-bold mb-3">ML Predictions</h3>
                <p className="text-slate-400 mb-4">2026 predictions using 3 trained models (94% accuracy) with real API weather data integration.</p>
                <span className="inline-flex items-center text-blue-400 group-hover:translate-x-2 transition">Predict <ArrowRight className="ml-2 w-4 h-4" /></span>
              </div>
            </Link>

            {/* Feature 6b: Predictions Comparison */}
            <Link href="/comparison" className="group">
              <div className="h-full bg-gradient-to-br from-purple-900/50 to-pink-900/50 hover:from-purple-900 hover:to-pink-900 border border-purple-700 hover:border-purple-500 rounded-xl p-8 transition cursor-pointer ring-2 ring-purple-500/30">
                <PredictiveAnalytics className="w-12 h-12 text-purple-300 mb-4 animate-pulse" />
                <h3 className="text-xl font-bold mb-3">Model Comparison</h3>
                <p className="text-slate-400 mb-4">See how our predictions outperform competitors & reveal unique patterns they missed.</p>
                <span className="inline-flex items-center text-purple-300 group-hover:translate-x-2 transition font-semibold">Compare <ArrowRight className="ml-2 w-4 h-4" /></span>
              </div>
            </Link>

            {/* Feature 7: Emergency Contacts */}
            <Link href="/contacts" className="group">
              <div className="h-full bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-blue-500 rounded-xl p-8 transition cursor-pointer">
                <Phone className="w-12 h-12 text-orange-400 mb-4" />
                <h3 className="text-xl font-bold mb-3">Emergency Contacts</h3>
                <p className="text-slate-400 mb-4">Authoritative contacts for rescue, relief, and emergency services with direct links and phone numbers.</p>
                <span className="inline-flex items-center text-blue-400 group-hover:translate-x-2 transition">View <ArrowRight className="ml-2 w-4 h-4" /></span>
              </div>
            </Link>

            {/* Feature 8: Information Pages */}
            <Link href="/info" className="group">
              <div className="h-full bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-blue-500 rounded-xl p-8 transition cursor-pointer">
                <Info className="w-12 h-12 text-cyan-400 mb-4" />
                <h3 className="text-xl font-bold mb-3">Disaster Info</h3>
                <p className="text-slate-400 mb-4">Details on earthquake zones, cyclone regions, floods, and disaster preparedness by state.</p>
                <span className="inline-flex items-center text-blue-400 group-hover:translate-x-2 transition">Learn <ArrowRight className="ml-2 w-4 h-4" /></span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* News Preview Section */}
      <section id="news" className="py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h2 className="text-4xl font-bold text-center mb-8">Latest Disaster Updates</h2>
          <p className="text-center text-slate-400 mb-8">Real-time news feed powered by SerpAPI, automatically parsed and mapped to locations</p>
          <Link href="/live-news">
            <Button variant="outline" className="w-full border-slate-600 hover:bg-slate-900 bg-transparent">
              View All News Updates <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 px-4 bg-slate-900/50">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-4xl font-bold mb-8">About DisasterWatch</h2>
          <p className="text-slate-300 text-lg mb-6">
            DisasterWatch is a comprehensive disaster management platform leveraging machine learning, real-time data integration, and predictive analytics to help detect, predict, and manage natural disasters across India.
          </p>
          <p className="text-slate-300 text-lg">
            Our platform integrates data from multiple authoritative sources including USGS, OpenWeather, SerpAPI, and Google Maps to provide comprehensive situational awareness.
          </p>
        </div>
      </section>

      {/* Footer */}
      <Footer />
      </div>
    </div>
  );
}
