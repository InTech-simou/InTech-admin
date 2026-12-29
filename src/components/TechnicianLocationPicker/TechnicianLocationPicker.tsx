import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './technician-location-picker.css';

type Props = {
  latitude: number | null;
  longitude: number | null;
  onChange: (latitude: number, longitude: number) => void;
  title?: string;
  description?: string;
};

const ALGIERS: [number, number] = [36.7538, 3.0588];
const TILE_URL = import.meta.env.VITE_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

export function TechnicianLocationPicker(props: Props) {
  const { latitude, longitude, onChange, title = 'Position de départ du technicien', description = 'Zoomez sur sa ville, puis cliquez sur sa position habituelle. Le point choisi sera enregistré automatiquement.' } = props;
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!containerRef.current) return;
    const map = L.map(containerRef.current).setView(
      latitude !== null && longitude !== null ? [latitude, longitude] : ALGIERS,
      latitude !== null && longitude !== null ? 13 : 6,
    );
    mapRef.current = map;
    L.tileLayer(TILE_URL, { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
    map.on('click', event => onChangeRef.current(Number(event.latlng.lat.toFixed(6)), Number(event.latlng.lng.toFixed(6))));
    const timer = window.setTimeout(() => map.invalidateSize(), 100);
    return () => { window.clearTimeout(timer); map.remove(); mapRef.current = null; markerRef.current = null; };
    // Create the map once; the next effect moves its marker when the selection changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || latitude === null || longitude === null) return;
    const position: L.LatLngExpression = [latitude, longitude];
    if (markerRef.current) markerRef.current.setLatLng(position);
    else markerRef.current = L.circleMarker(position, { radius: 8, color: '#ffffff', weight: 3, fillColor: '#7459dc', fillOpacity: 1 }).addTo(map);
  }, [latitude, longitude]);

  return <div className="technician-location-picker">
    <strong>{title}</strong>
    <p>{description}</p>
    <div ref={containerRef} className="technician-location-map" role="application" aria-label={title} />
    <div className="technician-location-selected" role="status">{latitude !== null && longitude !== null ? `Position choisie : ${latitude.toFixed(6)}, ${longitude.toFixed(6)}` : 'Aucune position choisie'}</div>
  </div>;
}
