'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, AlertCircle, Phone, MapPin, Users } from 'lucide-react';
import Footer from '@/components/footer';

export default function SOSPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-slate-950 to-black flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-black/80 backdrop-blur-md sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 hover:text-blue-400 transition text-slate-300">
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm">Back to Home</span>
          </Link>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-400 to-orange-400">
            Emergency SOS
          </h1>
          <div className="w-10"></div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Card className="bg-red-900/20 border-red-500/50 mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-400">
                <AlertCircle className="w-6 h-6 animate-pulse" />
                Emergency SOS System
              </CardTitle>
              <CardDescription className="text-slate-400">
                Real-time emergency request system for disaster situations
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-slate-800/30 border-slate-700 mb-6">
            <CardHeader>
              <CardTitle>Emergency Request Form</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-300">Your Location</label>
                <input
                  type="text"
                  placeholder="Enter your current location"
                  className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-300">Medical Condition</label>
                <textarea
                  placeholder="Describe any injuries or medical emergencies"
                  rows={3}
                  className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-300">Number of People Affected</label>
                <input
                  type="number"
                  placeholder="1"
                  min="1"
                  className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500"
                />
              </div>

              <Button className="w-full bg-red-600 hover:bg-red-700 text-white text-lg py-6 font-bold">
                <AlertCircle className="w-5 h-5 mr-2" />
                SEND EMERGENCY SOS
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/30 border-slate-700">
            <CardHeader>
              <CardTitle>Emergency Hotlines</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-slate-900 rounded-lg">
                <Phone className="w-5 h-5 text-red-400" />
                <div>
                  <p className="text-sm text-slate-400">National Disaster Hotline</p>
                  <p className="text-lg font-bold text-white">1800-DISASTER</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-slate-900 rounded-lg">
                <Phone className="w-5 h-5 text-orange-400" />
                <div>
                  <p className="text-sm text-slate-400">Emergency Ambulance</p>
                  <p className="text-lg font-bold text-white">102</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-slate-900 rounded-lg">
                <Phone className="w-5 h-5 text-yellow-400" />
                <div>
                  <p className="text-sm text-slate-400">Police Emergency</p>
                  <p className="text-lg font-bold text-white">100</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
