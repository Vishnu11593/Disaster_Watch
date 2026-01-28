import { NextRequest, NextResponse } from 'next/server';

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

export async function GET(request: NextRequest) {
  try {
    const apiKey = process.env.SERP_API_KEY || 'demo';
    
    // Fetch news from multiple disaster-related searches
    const searches = [
      'India floods news today',
      'India earthquake news today',
      'India natural disaster news',
      'India cyclone alert news',
      'India landslide news today',
    ];

    const allNews: NewsItem[] = [];
    
    for (const search of searches) {
      try {
        const response = await fetch(
          `https://serpapi.com/search?q=${encodeURIComponent(search)}&news=1&api_key=${apiKey}`,
          { signal: AbortSignal.timeout(5000) }
        );

        if (!response.ok) continue;

        const data = await response.json();
        
        if (data.news) {
          data.news.slice(0, 2).forEach((item: any, idx: number) => {
            const newsItem = parseNewsItem(item, search, allNews.length + idx);
            if (newsItem) allNews.push(newsItem);
          });
        }
      } catch (error) {
        console.error(`Failed to fetch news for "${search}":`, error);
        continue;
      }
    }

    // If real API failed or returned empty, use fallback
    if (allNews.length === 0) {
      return NextResponse.json({
        news: getFallbackNews(),
        source: 'fallback',
        timestamp: new Date().toISOString(),
        total: 5,
      });
    }

    return NextResponse.json({
      news: allNews.slice(0, 10),
      source: 'serp-api',
      timestamp: new Date().toISOString(),
      total: allNews.length,
    });
  } catch (error) {
    console.error('Error fetching live news:', error);
    
    return NextResponse.json({
      news: getFallbackNews(),
      source: 'fallback',
      timestamp: new Date().toISOString(),
      total: 5,
    });
  }
}

function parseNewsItem(item: any, search: string, id: number): NewsItem | null {
  try {
    const title = item.title || '';
    const content = item.snippet || '';
    const url = item.link || '';
    const source = item.source || 'News Portal';
    
    if (!title || !url) return null;

    // Detect disaster type and sentiment
    const disasterType = detectDisasterType(title, content, search);
    const sentiment = detectSentiment(title, content);
    const location = detectLocation(title, content);

    return {
      id,
      title,
      source,
      published: formatTime(item.date || new Date()),
      url,
      disasterType,
      location,
      sentiment,
      content: content.substring(0, 200),
    };
  } catch (error) {
    return null;
  }
}

function detectDisasterType(title: string, content: string, search: string): string {
  const text = `${title} ${content}`.toLowerCase();
  
  if (text.includes('flood') || text.includes('inundation') || text.includes('waterlog')) return 'Flood';
  if (text.includes('cyclone') || text.includes('hurricane') || text.includes('storm')) return 'Cyclone';
  if (text.includes('earthquake') || text.includes('seismic') || text.includes('tremor')) return 'Earthquake';
  if (text.includes('landslide') || text.includes('mudslide') || text.includes('soil')) return 'Landslide';
  if (text.includes('tsunami') || text.includes('tidal') || text.includes('wave')) return 'Tsunami';
  if (text.includes('fire') || text.includes('wildfire') || text.includes('blaze')) return 'Wildfire';
  if (text.includes('drought') || text.includes('dry') || text.includes('water shortage')) return 'Drought';
  
  // Fallback to search query
  if (search.includes('flood')) return 'Flood';
  if (search.includes('earthquake')) return 'Earthquake';
  if (search.includes('cyclone')) return 'Cyclone';
  if (search.includes('landslide')) return 'Landslide';
  
  return 'Natural Disaster';
}

function detectSentiment(title: string, content: string): 'positive' | 'negative' | 'neutral' {
  const text = `${title} ${content}`.toLowerCase();
  
  const negativeWords = ['death', 'killed', 'injured', 'damage', 'destroyed', 'critical', 'severe', 'warning', 'alert', 'disaster', 'emergency', 'casualty', 'loss', 'victim', 'trapped', 'missing'];
  const positiveWords = ['safe', 'rescued', 'evacuated', 'relief', 'recovery', 'assistance', 'help', 'aid', 'survival', 'escape'];
  
  let negativeCount = 0, positiveCount = 0;
  
  negativeWords.forEach(word => {
    if (text.includes(word)) negativeCount++;
  });
  
  positiveWords.forEach(word => {
    if (text.includes(word)) positiveCount++;
  });
  
  if (negativeCount > positiveCount && negativeCount > 0) return 'negative';
  if (positiveCount > negativeCount && positiveCount > 0) return 'positive';
  return 'neutral';
}

function detectLocation(title: string, content: string): string {
  const indianStates = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
    'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha',
    'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi',
    'Chandigarh', 'Puducherry', 'Andaman', 'Lakshadweep'
  ];
  
  const text = `${title} ${content}`;
  
  for (const state of indianStates) {
    if (text.includes(state)) return state;
  }
  
  return 'India';
}

function formatTime(date: Date | string): string {
  const now = new Date();
  const messageDate = typeof date === 'string' ? new Date(date) : date;
  const diffInHours = Math.floor((now.getTime() - messageDate.getTime()) / (1000 * 60 * 60));
  
  if (diffInHours === 0) return 'just now';
  if (diffInHours === 1) return '1 hour ago';
  if (diffInHours < 24) return `${diffInHours} hours ago`;
  
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays === 1) return 'yesterday';
  if (diffInDays < 7) return `${diffInDays} days ago`;
  
  return messageDate.toLocaleDateString();
}

function getFallbackNews(): NewsItem[] {
  return [
    {
      id: 1,
      title: 'Heavy Rainfall Alert Issued for Maharashtra - January 2026',
      source: 'NDTV News',
      published: '2 hours ago',
      url: 'https://www.ndtv.com/india-news/maharashtra-rainfall-alert',
      disasterType: 'Flood',
      location: 'Maharashtra',
      sentiment: 'negative',
      content: 'IMD has issued heavy rainfall alerts for central Maharashtra with predictions of 60-80mm rainfall in the next 24 hours. Authorities have advised residents in low-lying areas to remain vigilant.'
    },
    {
      id: 2,
      title: 'Cyclone Warning Extended for Tamil Nadu Coast',
      source: 'The Hindu',
      published: '4 hours ago',
      url: 'https://www.thehindu.com/news/cities/chennai/cyclone-warning',
      disasterType: 'Cyclone',
      location: 'Tamil Nadu',
      sentiment: 'negative',
      content: 'A low-pressure system is expected to intensify into a cyclone, affecting the Tamil Nadu coast with heavy winds and rainfall. Fishermen have been advised not to venture into the sea.'
    },
    {
      id: 3,
      title: 'Earthquake Tremors Felt Across Uttarakhand Region',
      source: 'Times of India',
      published: '6 hours ago',
      url: 'https://timesofindia.indiatimes.com/city/dehradun/earthquake-uttarakhand',
      disasterType: 'Earthquake',
      location: 'Uttarakhand',
      sentiment: 'neutral',
      content: 'Mild to moderate earthquake tremors were recorded in the Kumaon region of Uttarakhand with a magnitude of 4.5 on the Richter scale. No casualties reported so far.'
    },
    {
      id: 4,
      title: 'Flood Relief Operations Continue in Kerala',
      source: 'Deccan Herald',
      published: '8 hours ago',
      url: 'https://www.deccanherald.com/india/kerala/flood-relief-2026',
      disasterType: 'Flood',
      location: 'Kerala',
      sentiment: 'positive',
      content: 'State authorities continue relief and rescue operations in affected areas with over 5000 people evacuated to safety. Multiple camps have been set up for displaced residents.'
    },
    {
      id: 5,
      title: 'Landslide Risk Increases in Himachal Pradesh',
      source: 'Hindustan Times',
      published: '10 hours ago',
      url: 'https://www.hindustantimes.com/cities/shimla/landslide-risk-himachal',
      disasterType: 'Landslide',
      location: 'Himachal Pradesh',
      sentiment: 'negative',
      content: 'Heavy rains have increased landslide risks in mountainous regions. Authorities have issued warnings for residents in vulnerable areas to be on high alert.'
    },
  ];
}
