'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, MapPin, Hospital, AlertCircle, Phone } from 'lucide-react';
import { useState, useEffect } from 'react';
import Footer from '@/components/footer';

interface RescueResource {
  id: number;
  name: string;
  type: string;
  location: string;
  state: string;
  phone: string;
  address: string;
  available24x7: boolean;
  specialties: string[];
}

export default function RescueResourcesPage() {
  const [resources, setResources] = useState<RescueResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState('all');

  useEffect(() => {
    const fetchResources = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      setResources([
        {
          id: 1,
          name: 'All India Disaster Management Authority (NDMA)',
          type: 'Government',
          location: 'New Delhi',
          state: 'Delhi',
          phone: '011-26701700',
          address: 'NDMA Headquarters, 8A Krishna Menon Road, New Delhi',
          available24x7: true,
          specialties: ['Disaster Coordination', 'Emergency Response', 'Resource Allocation']
        },
        {
          id: 2,
          name: 'Indian Red Cross Society',
          type: 'NGO',
          location: 'Pan-India',
          state: 'All States',
          phone: '1800-110-708',
          address: 'Multiple Centers Across India',
          available24x7: true,
          specialties: ['Medical Assistance', 'Relief Distribution', 'Training']
        },
        {
          id: 3,
          name: 'National Institute of Disaster Management (NIDM)',
          type: 'Institute',
          location: 'New Delhi',
          state: 'Delhi',
          phone: '011-4141-4000',
          address: 'Lodhi Road, New Delhi',
          available24x7: false,
          specialties: ['Training', 'Research', 'Policy Development']
        },
        {
          id: 4,
          name: 'State Disaster Management Authority - Maharashtra',
          type: 'Government',
          location: 'Mumbai',
          state: 'Maharashtra',
          phone: '022-2166-9999',
          address: 'Gateway Building, Apollo Bunder, Mumbai',
          available24x7: true,
          specialties: ['State-Level Coordination', 'Relief Operations', 'Rescue']
        },
        {
          id: 5,
          name: 'Doctors Without Borders (MSF)',
          type: 'NGO',
          location: 'Multiple',
          state: 'Pan-India',
          phone: '+91-11-4042-9000',
          address: 'Multiple Centers',
          available24x7: true,
          specialties: ['Medical Care', 'Emergency Response', 'Health Services']
        }
      ]);
      setLoading(false);
    };

    fetchResources();
  }, []);

  const types = ['all', ...new Set(resources.map(r => r.type))];
  const filteredResources = selectedType === 'all' ? resources : resources.filter(r => r.type === selectedType);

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
            Rescue Resources
          </h1>
          <div className="w-10"></div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <div className="lg:col-span-1">
            <Card className="bg-slate-800/30 border-slate-700 sticky top-24">
              <CardHeader>
                <CardTitle className="text-base">Filter by Type</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {types.map(type => (
                  <button
                    key={type}
                    onClick={() => setSelectedType(type)}
                    className={`w-full text-left px-3 py-2 rounded-lg transition ${
                      selectedType === type
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-400 hover:text-white hover:bg-slate-700'
                    }`}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Resources List */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="flex justify-center items-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredResources.map(resource => (
                  <Card key={resource.id} className="bg-slate-800/30 border-slate-700 hover:border-blue-500/50 transition">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="flex items-center gap-2 text-lg">
                            <Hospital className="w-5 h-5 text-blue-400" />
                            {resource.name}
                          </CardTitle>
                          <CardDescription className="text-slate-400 mt-1">
                            {resource.type} • {resource.location}, {resource.state}
                          </CardDescription>
                        </div>
                        {resource.available24x7 && (
                          <div className="bg-green-900/20 text-green-400 px-3 py-1 rounded-full text-xs font-semibold">
                            24/7 Available
                          </div>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid md:grid-cols-2 gap-3">
                        <div className="flex items-center gap-2 text-slate-300">
                          <Phone className="w-4 h-4 text-blue-400" />
                          <a href={`tel:${resource.phone}`} className="hover:text-blue-400">
                            {resource.phone}
                          </a>
                        </div>
                        <div className="flex items-center gap-2 text-slate-300">
                          <MapPin className="w-4 h-4 text-cyan-400" />
                          {resource.location}
                        </div>
                      </div>

                      <p className="text-sm text-slate-400">{resource.address}</p>

                      <div className="flex flex-wrap gap-2">
                        {resource.specialties.map((specialty, idx) => (
                          <span key={idx} className="text-xs bg-slate-700 text-slate-200 px-2 py-1 rounded">
                            {specialty}
                          </span>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {filteredResources.length === 0 && (
                  <Card className="bg-slate-800/30 border-slate-700">
                    <CardContent className="pt-12 pb-12 text-center">
                      <p className="text-slate-400">No resources found for this type</p>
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
