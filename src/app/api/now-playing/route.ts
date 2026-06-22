import { COUNTRIES } from '@/lib/countries';

export const maxDuration = 60;
export const dynamic = 'force-dynamic';

const LASTFM_API_KEY = process.env.LASTFM_API_KEY!;
const CACHE_TTL = 10 * 60 * 1000; // 10 分钟

type CacheData = {
  countries: Record<string, any>;
  updated_at: number;
  total_countries: number;
} | null;

const cache: { data: CacheData; timestamp: number } = { data: null, timestamp: 0 };

interface LastfmTrack {
  name: string;
  artist: { name: string };
  listeners: string;
  url: string;
}

async function fetchLastfmCountry(countryName: string): Promise<any[] | null> {
  try {
    const url = `https://ws.audioscrobbler.com/2.0/?method=geo.gettoptracks&country=${encodeURIComponent(countryName)}&api_key=${LASTFM_API_KEY}&format=json&limit=5`;
    const resp = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!resp.ok) return null;
    const data = await resp.json();
    const tracks = data?.tracks?.track;
    if (!tracks) return null;
    const arr = Array.isArray(tracks) ? tracks : [tracks];
    return arr.slice(0, 5).map((t: LastfmTrack) => ({
      title: t.name,
      artist: t.artist?.name || '?',
      listeners: parseInt(t.listeners || '0', 10),
    }));
  } catch {
    return null;
  }
}

export async function GET() {
  // 检查缓存
  if (cache.data && Date.now() - cache.timestamp < CACHE_TTL) {
    return Response.json({ ...cache.data, cached: true });
  }

  // 分批请求：每批 10 个国家，批间间隔 300ms
  const allData: Record<string, any> = {};
  const batchSize = 10;

  for (let i = 0; i < COUNTRIES.length; i += batchSize) {
    const batch = COUNTRIES.slice(i, i + batchSize);
    const results = await Promise.allSettled(
      batch.map(async (country) => {
        const tracks = await fetchLastfmCountry(country.lastfm);
        return { country, tracks };
      })
    );

    for (const result of results) {
      if (result.status === 'fulfilled' && result.value.tracks) {
        const { country, tracks } = result.value;
        allData[country.code] = {
          code: country.code,
          name: country.name,
          nameCN: country.nameCN,
          flag: country.flag,
          lat: country.lat,
          lng: country.lng,
          itunes: country.itunes,
          tracks,
        };
      }
    }

    // 批间延迟，避免 Last.fm 限速
    if (i + batchSize < COUNTRIES.length) {
      await new Promise((r) => setTimeout(r, 300));
    }
  }

  cache.data = {
    countries: allData,
    updated_at: Date.now(),
    total_countries: Object.keys(allData).length,
  };
  cache.timestamp = Date.now();

  return Response.json({ ...cache.data, cached: false });
}
