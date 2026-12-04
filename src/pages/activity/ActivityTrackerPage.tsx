import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import L from 'leaflet';
import { CheckCircle2, MapPin, Pause, Play, Search, Square } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { activityApi } from '../../services/endpoints';
import { haversineDistanceMeters, searchOsmPlaces, type OsmPlaceSuggestion } from '../../utils/osmRouting';
import { PageHeader, StatusPill, SurfaceCard } from '../../components/common/Cards';

export function ActivityTrackerPage() {
  const { type = 'walking' } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const goalType = searchParams.get('goalType') || 'time';
  const targetValue = Number(searchParams.get('target')) || 30;

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const routeLineRef = useRef<L.Polyline | null>(null);
  const userMarkerRef = useRef<L.CircleMarker | null>(null);
  const destMarkerRef = useRef<L.CircleMarker | null>(null);

  const [coords, setCoords] = useState<[number, number]>([13.0827, 80.2707]); // Default Chennai fallback until GPS locks
  const [gpsStatus, setGpsStatus] = useState<'Locating' | 'Locked' | 'Manual'>('Locating');
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<OsmPlaceSuggestion[]>([]);
  const [selectedDest, setSelectedDest] = useState<OsmPlaceSuggestion | null>(null);

  const [isRunning, setIsRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [distanceKm, setDistanceKm] = useState(0);
  const [saving, setSaving] = useState(false);
  const pathPointsRef = useRef<Array<[number, number]>>([]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = L.map(mapContainerRef.current, { zoomControl: true }).setView(coords, 14);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      maxZoom: 19,
    }).addTo(map);

    userMarkerRef.current = L.circleMarker(coords, {
      radius: 8,
      color: '#10A37F',
      fillColor: '#10A37F',
      fillOpacity: 1,
      weight: 3,
    }).addTo(map);
    routeLineRef.current = L.polyline([], { color: '#10A37F', weight: 4 }).addTo(map);
    mapRef.current = map;

    if ('geolocation' in navigator) {
      const watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          setCoords([lat, lon]);
          setGpsStatus('Locked');
          userMarkerRef.current?.setLatLng([lat, lon]);
          map.panTo([lat, lon]);
        },
        () => setGpsStatus('Manual'),
        { enableHighAccuracy: true, maximumAge: 5000 }
      );
      return () => {
        navigator.geolocation.clearWatch(watchId);
        map.remove();
        mapRef.current = null;
      };
    } else {
      setGpsStatus('Manual');
      return () => {
        map.remove();
        mapRef.current = null;
      };
    }
  }, []);

  // Track live GPS distance + seconds while active
  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning]);

  useEffect(() => {
    if (!isRunning || gpsStatus !== 'Locked') return;
    const pts = pathPointsRef.current;
    const last = pts[pts.length - 1];
    if (!last) {
      pts.push(coords);
    } else {
      const deltaM = haversineDistanceMeters(last[0], last[1], coords[0], coords[1]);
      if (deltaM >= 3 && deltaM < 500) {
        pts.push(coords);
        setDistanceKm((d) => d + deltaM / 1000);
        routeLineRef.current?.setLatLngs(pts);
      }
    }
  }, [coords, isRunning, gpsStatus]);

  // Autocomplete search
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const t = window.setTimeout(async () => {
      const res = await searchOsmPlaces(searchQuery, coords[0], coords[1]);
      setSuggestions(res.slice(0, 6));
    }, 350);
    return () => window.clearTimeout(t);
  }, [searchQuery, coords]);

  const pinDestination = (place: OsmPlaceSuggestion) => {
    setSelectedDest(place);
    setSuggestions([]);
    setSearchQuery(place.shortName);
    if (mapRef.current) {
      destMarkerRef.current?.remove();
      destMarkerRef.current = L.circleMarker([place.lat, place.lon], {
        radius: 9,
        color: '#f59e0b',
        fillColor: '#f59e0b',
        fillOpacity: 0.9,
        weight: 3,
      })
        .bindPopup(place.displayName)
        .addTo(mapRef.current);
      mapRef.current.fitBounds(
        L.latLngBounds([coords, [place.lat, place.lon]]).pad(0.25)
      );
    }
  };

  const paceStr =
    distanceKm > 0.05 && elapsedSeconds > 0
      ? `${Math.floor(elapsedSeconds / 60 / distanceKm)}:${String(Math.round((elapsedSeconds / distanceKm) % 60)).padStart(2, '0')} /km`
      : '0:00 /km';
  const estCalories = Math.max(
    Math.round(elapsedSeconds * (type === 'running' ? 0.19 : type === 'cycling' ? 0.16 : 0.1)),
    Math.round(distanceKm * 60)
  );
  const estSteps = type === 'cycling' ? 0 : Math.round(distanceKm * 1310);

  const handleFinish = async () => {
    if (!user?.email) return;
    setIsRunning(false);
    setSaving(true);
    try {
      await activityApi.recordSession({
        email: user.email,
        session_uuid: crypto.randomUUID(),
        activity_type: type.toUpperCase(),
        duration_seconds: Math.max(1, elapsedSeconds),
        target_type: goalType,
        target_value: targetValue,
        distance_km: Math.round(distanceKm * 100) / 100,
        calories_burned: estCalories,
        avg_pace: paceStr,
        avg_heart_rate: 122,
        steps: estSteps,
        tracking_source: gpsStatus === 'Locked' ? 'web_gps' : 'web_manual',
      });
      navigate('/activity/history');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={`${type.charAt(0).toUpperCase() + type.slice(1)} Live Map & Tracker`}
        subtitle={`Goal: ${targetValue} ${goalType === 'time' ? 'minutes' : 'km'} · Free OpenStreetMap + Photon/Nominatim routing`}
        backTo={() => navigate('/activity/start')}
        action={<StatusPill label={`GPS: ${gpsStatus}`} tone={gpsStatus === 'Locked' ? 'optimal' : 'warning'} />}
      />

      {/* Search Bar */}
      <div className="relative">
        <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border border-[var(--vs-border)] bg-[var(--vs-surface)]">
          <Search className="w-4 h-4 text-[var(--vs-text-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search destination / place"
            className="flex-1 bg-transparent text-sm focus:outline-none"
          />
          {selectedDest && (
            <span className="text-xs font-semibold text-amber-500 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> {(selectedDest.distanceMeters / 1000).toFixed(2)} km away
            </span>
          )}
        </div>

        {suggestions.length > 0 && (
          <div className="absolute z-30 left-0 right-0 mt-1 rounded-2xl border border-[var(--vs-border)] bg-[var(--vs-surface)] shadow-xl divide-y divide-[var(--vs-border)] overflow-hidden">
            {suggestions.map((s, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => pinDestination(s)}
                className="w-full px-4 py-2.5 text-left hover:bg-[var(--vs-surface-alt)] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{s.shortName}</p>
                  <p className="text-xs text-[var(--vs-text-muted)] truncate">{s.subtitle}</p>
                </div>
                <span className="text-xs font-semibold text-[var(--vs-primary)] shrink-0">
                  {(s.distanceMeters / 1000).toFixed(1)} km
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Dark OSM Map */}
      <div ref={mapContainerRef} className="h-80 sm:h-96 w-full rounded-3xl border border-[var(--vs-border)] overflow-hidden z-10" />

      {/* Live HUD */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <SurfaceCard>
          <p className="text-xs text-[var(--vs-text-muted)]">Elapsed Time</p>
          <p className="text-2xl font-extrabold mt-1">
            {String(Math.floor(elapsedSeconds / 60)).padStart(2, '0')}:{String(elapsedSeconds % 60).padStart(2, '0')}
          </p>
        </SurfaceCard>
        <SurfaceCard>
          <p className="text-xs text-[var(--vs-text-muted)]">Distance</p>
          <p className="text-2xl font-extrabold mt-1">{distanceKm.toFixed(2)} km</p>
        </SurfaceCard>
        <SurfaceCard>
          <p className="text-xs text-[var(--vs-text-muted)]">Avg Pace</p>
          <p className="text-2xl font-extrabold mt-1">{paceStr}</p>
        </SurfaceCard>
        <SurfaceCard>
          <p className="text-xs text-[var(--vs-text-muted)]">Calories Burned</p>
          <p className="text-2xl font-extrabold mt-1">{estCalories} kcal</p>
        </SurfaceCard>
      </div>

      <SurfaceCard className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsRunning(!isRunning)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--vs-primary)] text-white text-sm font-semibold"
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isRunning ? 'Pause' : elapsedSeconds > 0 ? 'Resume' : 'Start Tracking'}
          </button>
          <button
            type="button"
            onClick={() => setDistanceKm((d) => d + 0.25)}
            className="px-3.5 py-2.5 rounded-xl border border-[var(--vs-border)] text-xs font-semibold hover:bg-[var(--vs-surface-alt)]"
            title="Manual distance increment for desktop sessions without live GPS movement"
          >
            + 0.25 km (Manual)
          </button>
        </div>

        <button
          type="button"
          disabled={saving || elapsedSeconds === 0}
          onClick={handleFinish}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold disabled:opacity-50"
        >
          {saving ? <Square className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          {saving ? 'Saving...' : 'Finish & Save Session'}
        </button>
      </SurfaceCard>
    </div>
  );
}
