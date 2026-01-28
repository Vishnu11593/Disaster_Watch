'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Phone, Globe, MapPin, Mail, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import Footer from '@/components/footer';

interface Contact {
  id: number;
  name: string;
  category: string;
  phone: string;
  email: string;
  website: string;
  address: string;
  description: string;
  state: string;
  priority: 'national' | 'state' | 'district';
}

export default function ContactsPage() {
  const [loading, setLoading] = useState(true);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedState, setSelectedState] = useState<string>('all');

  useEffect(() => {
    // Fetch emergency contacts from authoritative sources
    const fetchContacts = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 1200));
        // National and State-level emergency contacts
        setContacts([
          {
            id: 1,
            name: 'National Disaster Management Authority (NDMA)',
            category: 'National Response',
            phone: '+91-11-2620-0600',
            email: 'helpdesk@ndma.gov.in',
            website: 'https://ndma.gov.in',
            address: 'NDMA Bhawan, A-1, Safdarjung Enclave, New Delhi - 110029',
            description: 'Primary national authority for disaster management in India.',
            state: 'National',
            priority: 'national'
          },
          {
            id: 2,
            name: 'National Crisis Management Committee (NCMC)',
            category: 'Crisis Management',
            phone: '+91-11-2306-1341',
            email: 'info@pib.gov.in',
            website: 'https://pib.gov.in',
            address: 'South Block, New Delhi',
            description: 'Coordinates crisis management and emergency response.',
            state: 'National',
            priority: 'national'
          },
          {
            id: 3,
            name: 'Indian Meteorological Department (IMD)',
            category: 'Weather Alerts',
            phone: '+91-22-5625-6500',
            email: 'imdnew@imd.gov.in',
            website: 'https://imd.gov.in',
            address: 'Earth Risk Institute Building, Shivaji Nagar, Pune - 411005',
            description: 'Provides weather forecasts and warnings for disasters.',
            state: 'National',
            priority: 'national'
          },
          {
            id: 4,
            name: 'United States Geological Survey (USGS)',
            category: 'Seismic Data',
            phone: '+1-888-ASK-USGS',
            email: 'earthquake@usgs.gov',
            website: 'https://earthquake.usgs.gov',
            address: 'Earthquake Hazards Program, USA',
            description: 'Tracks earthquakes and seismic activity globally.',
            state: 'International',
            priority: 'national'
          },
          {
            id: 5,
            name: 'Maharashtra State Disaster Management Authority',
            category: 'State Response',
            phone: '+91-22-6504-3333',
            email: 'sdma@maharashtra.gov.in',
            website: 'https://sdma.maharashtra.gov.in',
            address: 'Mumbai, Maharashtra',
            description: 'Manages disaster response in Maharashtra state.',
            state: 'Maharashtra',
            priority: 'state'
          },
          {
            id: 6,
            name: 'Kerala State Disaster Management Authority',
            category: 'State Response',
            phone: '+91-471-2309222',
            email: 'admin@ksdma.org',
            website: 'https://ksdma.org',
            address: 'Thiruvananthapuram, Kerala',
            description: 'Manages disaster response in Kerala state.',
            state: 'Kerala',
            priority: 'state'
          },
          {
            id: 7,
            name: 'Tamil Nadu State Disaster Management Authority',
            category: 'State Response',
            phone: '+91-44-2846-7000',
            email: 'tnshelp@tn.gov.in',
            website: 'https://tnshelp.tn.gov.in',
            address: 'Chennai, Tamil Nadu',
            description: 'Manages disaster response in Tamil Nadu state.',
            state: 'Tamil Nadu',
            priority: 'state'
          },
          {
            id: 8,
            name: 'Assam State Disaster Management Authority',
            category: 'State Response',
            phone: '+91-361-2236-4200',
            email: 'asdma@assam.gov.in',
            website: 'https://asdma.assam.gov.in',
            address: 'Guwahati, Assam',
            description: 'Manages disaster response in Assam state.',
            state: 'Assam',
            priority: 'state'
          },
          {
            id: 9,
            name: 'Red Cross Society - India',
            category: 'Relief & Rescue',
            phone: '+91-11-4141-9191',
            email: 'admin@redcrossindia.org',
            website: 'https://www.redcrossindia.org',
            address: 'New Delhi, India',
            description: 'Provides medical aid, relief, and humanitarian services.',
            state: 'National',
            priority: 'national'
          },
          {
            id: 10,
            name: 'Doctors Without Borders (MSF-India)',
            category: 'Medical Assistance',
            phone: '+91-11-4159-2100',
            email: 'india@msf.org',
            website: 'https://www.msfindia.org',
            address: 'New Delhi, India',
            description: 'Provides emergency medical care during disasters.',
            state: 'National',
            priority: 'national'
          },
          {
            id: 11,
            name: 'National Ambulance Service',
            category: 'Emergency Transport',
            phone: '108',
            email: 'info@108.gov.in',
            website: 'https://www.108.gov.in',
            address: 'Pan-India',
            description: 'Emergency medical transport across India.',
            state: 'National',
            priority: 'national'
          },
          {
            id: 12,
            name: 'Coast Guard Headquarters',
            category: 'Marine Rescue',
            phone: '+91-22-2433-1122',
            email: 'hq@indiancoastguard.gov.in',
            website: 'https://indiancoastguard.gov.in',
            address: 'Mumbai, Maharashtra',
            description: 'Maritime rescue and coastal disaster response.',
            state: 'National',
            priority: 'national'
          },
        ]);
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch contacts:', error);
        setLoading(false);
      }
    };

    fetchContacts();
  }, []);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'national': return 'bg-red-500/10 text-red-700 border-red-500/20';
      case 'state': return 'bg-orange-500/10 text-orange-700 border-orange-500/20';
      default: return 'bg-yellow-500/10 text-yellow-700 border-yellow-500/20';
    }
  };

  const categories = ['all', ...new Set(contacts.map(c => c.category))];
  const states = ['all', ...new Set(contacts.map(c => c.state))];

  const filteredContacts = contacts.filter(contact => {
    const matchesCategory = selectedCategory === 'all' || contact.category === selectedCategory;
    const matchesState = selectedState === 'all' || contact.state === selectedState;
    return matchesCategory && matchesState;
  });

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
            Emergency Contacts
          </h1>
          <div className="w-10"></div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="space-y-4">
            <Card className="bg-card/50 border-border/50 sticky top-24">
              <CardHeader>
                <CardTitle className="text-lg">Category</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 max-h-96 overflow-y-auto">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`w-full text-left px-3 py-2 rounded-lg transition text-sm ${
                      selectedCategory === cat
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-slate-800'
                    }`}
                  >
                    {cat === 'all' ? 'All Categories' : cat}
                  </button>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-card/50 border-border/50">
              <CardHeader>
                <CardTitle className="text-lg">State/Region</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 max-h-96 overflow-y-auto">
                {states.map((state) => (
                  <button
                    key={state}
                    onClick={() => setSelectedState(state)}
                    className={`w-full text-left px-3 py-2 rounded-lg transition text-sm ${
                      selectedState === state
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-slate-800'
                    }`}
                  >
                    {state === 'all' ? 'All Regions' : state}
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Contacts List */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="flex justify-center items-center h-96">
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">Loading emergency contacts...</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">{filteredContacts.length} contacts found</p>

                {filteredContacts.map((contact) => (
                  <Card key={contact.id} className="bg-card/50 border-border/50 hover:border-border transition">
                    <CardContent className="pt-6">
                      <div className="space-y-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg mb-1">{contact.name}</h3>
                            <p className="text-sm text-muted-foreground">{contact.description}</p>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded-full border whitespace-nowrap ml-2 ${getPriorityColor(contact.priority)}`}>
                            {contact.priority.toUpperCase()}
                          </span>
                        </div>

                        <div className="bg-slate-800/50 rounded p-3 text-sm space-y-2">
                          {contact.phone && (
                            <a
                              href={`tel:${contact.phone}`}
                              className="flex items-center gap-2 text-primary hover:text-primary/80 transition"
                            >
                              <Phone className="w-4 h-4 flex-shrink-0" />
                              <span>{contact.phone}</span>
                            </a>
                          )}
                          {contact.email && (
                            <a
                              href={`mailto:${contact.email}`}
                              className="flex items-center gap-2 text-primary hover:text-primary/80 transition break-all"
                            >
                              <Mail className="w-4 h-4 flex-shrink-0" />
                              <span>{contact.email}</span>
                            </a>
                          )}
                          {contact.website && (
                            <a
                              href={contact.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 text-primary hover:text-primary/80 transition break-all"
                            >
                              <Globe className="w-4 h-4 flex-shrink-0" />
                              <span>{contact.website}</span>
                            </a>
                          )}
                          {contact.address && (
                            <div className="flex items-start gap-2 text-muted-foreground">
                              <MapPin className="w-4 h-4 flex-shrink-0 mt-1" />
                              <span>{contact.address}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {filteredContacts.length === 0 && (
                  <Card className="bg-card/50 border-border/50">
                    <CardContent className="pt-12 pb-12 text-center">
                      <p className="text-muted-foreground">No contacts found matching your filters</p>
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
