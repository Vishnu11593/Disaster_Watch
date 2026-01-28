'use client';

import Link from 'next/link';
import { AlertCircle, MapPin, Phone, Mail, Globe, Heart } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-900/50 border-t border-slate-800 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* About */}
          <div className="space-y-4">
            <h3 className="font-semibold text-white flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-500" />
              DisasterGuard
            </h3>
            <p className="text-sm text-slate-400">
              Advanced disaster prediction and management system powered by machine learning and real-time data.
            </p>
          </div>

          {/* Navigation */}
          <div className="space-y-4">
            <h4 className="font-semibold text-white">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/dashboard"
                  className="text-slate-400 hover:text-blue-400 transition-colors"
                >
                  Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/predictions"
                  className="text-slate-400 hover:text-blue-400 transition-colors"
                >
                  Predictions
                </Link>
              </li>
              <li>
                <Link
                  href="/comparison"
                  className="text-slate-400 hover:text-blue-400 transition-colors"
                >
                  Model Comparison
                </Link>
              </li>
              <li>
                <Link href="/map" className="text-slate-400 hover:text-blue-400 transition-colors">
                  Disaster Map
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div className="space-y-4">
            <h4 className="font-semibold text-white">Resources</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/info" className="text-slate-400 hover:text-blue-400 transition-colors">
                  Disaster Info
                </Link>
              </li>
              <li>
                <Link
                  href="/historical"
                  className="text-slate-400 hover:text-blue-400 transition-colors"
                >
                  Historical Data
                </Link>
              </li>
              <li>
                <Link
                  href="/live-news"
                  className="text-slate-400 hover:text-blue-400 transition-colors"
                >
                  Live News
                </Link>
              </li>
              <li>
                <Link
                  href="/contacts"
                  className="text-slate-400 hover:text-blue-400 transition-colors"
                >
                  Emergency Contacts
                </Link>
              </li>
            </ul>
          </div>

          {/* Emergency */}
          <div className="space-y-4">
            <h4 className="font-semibold text-white">Emergency</h4>
            <Link
              href="/sos"
              className="block bg-red-900/20 border border-red-500/50 rounded-lg p-3 hover:bg-red-900/30 transition-colors"
            >
              <div className="flex items-center gap-2 mb-1">
                <AlertCircle className="h-4 w-4 text-red-500" />
                <span className="font-semibold text-red-400">SOS Button</span>
              </div>
              <p className="text-xs text-slate-400">Emergency assistance</p>
            </Link>
            <div className="text-sm space-y-1">
              <div className="flex items-center gap-2 text-slate-400">
                <Phone className="h-4 w-4" />
                <span>1800-DISASTER</span>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-slate-800 my-8" />

        {/* Bottom Footer */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-slate-400">
            © {currentYear} DisasterGuard. All rights reserved.
          </p>

          <div className="flex items-center gap-4 text-sm text-slate-400">
            <Link href="/" className="hover:text-blue-400 transition-colors">
              Privacy Policy
            </Link>
            <div className="w-1 h-1 bg-slate-700 rounded-full" />
            <Link href="/" className="hover:text-blue-400 transition-colors">
              Terms of Service
            </Link>
            <div className="w-1 h-1 bg-slate-700 rounded-full" />
            <a href="/" className="hover:text-blue-400 transition-colors">
              Contact Us
            </a>
          </div>

          <div className="flex items-center gap-1 text-sm text-slate-400">
            <span>Made with</span>
            <Heart className="h-4 w-4 text-red-500" />
            <span>for disaster resilience</span>
          </div>
        </div>

        {/* Data Sources Attribution */}
        <div className="mt-8 pt-8 border-t border-slate-800">
          <p className="text-xs text-slate-500 mb-3 font-semibold">Data Sources & Attribution</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs text-slate-500">
            <div>India Meteorological Department (IMD)</div>
            <div>OpenWeather API</div>
            <div>USGS Seismic Data</div>
            <div>Geological Survey of India</div>
            <div>NDMA - Disaster Data</div>
            <div>Bay of Bengal Research</div>
            <div>Historical Satellite Data</div>
            <div>State Disaster Management</div>
          </div>
        </div>
      </div>
    </footer>
  );
}
