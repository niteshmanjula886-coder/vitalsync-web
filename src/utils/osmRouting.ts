export interface OsmPlaceSuggestion {
  displayName: string;
  shortName: string;
  subtitle: string;
  lat: number;
  lon: number;
  distanceMeters: number;
}

const LOCAL_ABBREVIATIONS: Array<[RegExp, string]> = [
  [/\bt\s*nagar\b|\btnagar\b/gi, 'T Nagar'],
  [/\bkk\s*nagar\b|\bkknagar\b/gi, 'K. K. Nagar'],
  [/\banna\s*nagar\b|\bannanagar\b/gi, 'Anna Nagar'],
  [/\bcmbt\b/gi, 'Koyambedu'],
  [/\bomr\b/gi, 'Old Mahabalipuram Road'],
  [/\becr\b/gi, 'East Coast Road'],
  [/\bgst\b/gi, 'Grand Southern Trunk Road'],
];

export function normalizePlaceQuery(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  let expanded = trimmed;
  for (const [pattern, replacement] of LOCAL_ABBREVIATIONS) {
    expanded = expanded.replace(pattern, replacement);
  }
  const set = new Set<string>([trimmed]);
  if (expanded.toLowerCase() !== trimmed.toLowerCase()) set.add(expanded);
  return Array.from(set);
}

export function haversineDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function searchOsmPlaces(
  rawQuery: string,
  currentLat: number,
  currentLon: number
): Promise<OsmPlaceSuggestion[]> {
  const variants = normalizePlaceQuery(rawQuery);
  if (variants.length === 0) return [];

  const collected = new Map<string, OsmPlaceSuggestion>();

  for (const q of variants) {
    try {
      const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&lat=${currentLat}&lon=${currentLon}&limit=8`;
      const res = await fetch(photonUrl);
      if (res.ok) {
        const json = (await res.json()) as {
          features?: Array<{
            geometry?: { coordinates?: [number, number] };
            properties?: { name?: string; street?: string; city?: string; state?: string; district?: string };
          }>;
        };
        for (const f of json.features || []) {
          const coords = f.geometry?.coordinates;
          if (!coords || coords.length < 2) continue;
          const [lon, lat] = coords;
          const p = f.properties || {};
          const shortName = p.name || p.street || q;
          const subtitle = [p.street, p.district, p.city, p.state].filter(Boolean).join(', ');
          const displayName = subtitle ? `${shortName} — ${subtitle}` : shortName;
          const key = `${lat.toFixed(4)},${lon.toFixed(4)}`;
          collected.set(key, {
            displayName,
            shortName,
            subtitle,
            lat,
            lon,
            distanceMeters: haversineDistanceMeters(currentLat, currentLon, lat, lon),
          });
        }
      }
    } catch {
      // Fallback to Nominatim below
    }
  }

  if (collected.size === 0) {
    try {
      const q = variants[variants.length - 1];
      const dLon = 0.25;
      const dLat = 0.25;
      const viewbox = `${currentLon - dLon},${currentLat + dLat},${currentLon + dLon},${currentLat - dLat}`;
      const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=8&viewbox=${viewbox}&q=${encodeURIComponent(q)}`;
      const res = await fetch(nomUrl);
      if (res.ok) {
        const rows = (await res.json()) as Array<{ display_name: string; lat: string; lon: string }>;
        for (const r of rows) {
          const lat = parseFloat(r.lat);
          const lon = parseFloat(r.lon);
          if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
          const shortName = r.display_name.split(',')[0] || q;
          const subtitle = r.display_name.split(',').slice(1, 4).join(', ').trim();
          collected.set(`${lat.toFixed(4)},${lon.toFixed(4)}`, {
            displayName: r.display_name,
            shortName,
            subtitle,
            lat,
            lon,
            distanceMeters: haversineDistanceMeters(currentLat, currentLon, lat, lon),
          });
        }
      }
    } catch {
      // Offline / rate limited
    }
  }

  return Array.from(collected.values()).sort((a, b) => a.distanceMeters - b.distanceMeters);
}
