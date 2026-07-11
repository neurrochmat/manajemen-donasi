import React, { useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix default marker icon issue with bundlers
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

/**
 * Creates a numbered circle marker icon with a given color.
 */
const createNumberedIcon = (number, color) => {
  return L.divIcon({
    className: 'custom-numbered-marker',
    html: `<div style="
      background: ${color};
      color: white;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
      border: 2.5px solid white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      font-family: 'Inter', system-ui, sans-serif;
    ">${number}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -16],
  });
};

/**
 * Creates a special icon for the kantor (start/end) location.
 */
const kantorIcon = L.divIcon({
  className: 'custom-kantor-marker',
  html: `<div style="
    background: #0B2346;
    color: white;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    font-weight: 700;
    border: 3px solid white;
    box-shadow: 0 3px 12px rgba(0,0,0,0.35);
    font-family: 'Inter', system-ui, sans-serif;
  ">🏢</div>`,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
  popupAnchor: [0, -20],
});

/**
 * Auto-fit the map bounds to show all markers.
 */
const FitBounds = ({ bounds }) => {
  const map = useMap();
  React.useEffect(() => {
    if (bounds && bounds.length > 0) {
      const leafletBounds = L.latLngBounds(bounds);
      map.fitBounds(leafletBounds, { padding: [40, 40], maxZoom: 15 });
    }
  }, [bounds, map]);
  return null;
};

/**
 * RouteMapPreview — Displays a Leaflet map with the kantor as start/end point
 * and numbered stop markers connected by a polyline route.
 */
const RouteMapPreview = ({ depotLatitude, depotLongitude, stops }) => {
  // Filter stops that have valid coordinates
  const validStops = useMemo(() => {
    return (stops || [])
      .filter(s => s.latitude && s.longitude)
      .sort((a, b) => a.stop_order - b.stop_order);
  }, [stops]);

  // Build ordered route coordinates: Kantor -> Stop 1 -> Stop 2 -> ... -> Kantor
  const routeCoords = useMemo(() => {
    if (!depotLatitude || !depotLongitude) return [];
    const kantor = [depotLatitude, depotLongitude];
    const coords = [kantor];
    validStops.forEach(s => coords.push([s.latitude, s.longitude]));
    coords.push(kantor); // Return to kantor
    return coords;
  }, [depotLatitude, depotLongitude, validStops]);

  // All point bounds for auto-fit
  const allBounds = useMemo(() => {
    const points = [];
    if (depotLatitude && depotLongitude) {
      points.push([depotLatitude, depotLongitude]);
    }
    validStops.forEach(s => points.push([s.latitude, s.longitude]));
    return points;
  }, [depotLatitude, depotLongitude, validStops]);

  const center = useMemo(() => {
    if (depotLatitude && depotLongitude) return [depotLatitude, depotLongitude];
    return [-6.99, 110.42]; // default fallback
  }, [depotLatitude, depotLongitude]);

  if (!depotLatitude || !depotLongitude || validStops.length === 0) {
    return (
      <div className="flex items-center justify-center h-[400px] bg-slate-50 border border-slate-200 rounded-xl text-slate-400 text-sm">
        Data koordinat tidak tersedia untuk menampilkan peta.
      </div>
    );
  }

  return (
    <div className="h-[450px] rounded-xl overflow-hidden border border-slate-200 shadow-sm">
      <MapContainer
        center={center}
        zoom={13}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitBounds bounds={allBounds} />

        {/* Route polyline */}
        <Polyline
          positions={routeCoords}
          pathOptions={{
            color: '#245C99',
            weight: 3,
            opacity: 0.8,
            dashArray: '8, 6',
          }}
        />

        {/* Kantor marker */}
        <Marker position={[depotLatitude, depotLongitude]} icon={kantorIcon}>
          <Popup>
            <div style={{ fontFamily: "'Inter', system-ui, sans-serif", fontSize: '12px' }}>
              <strong>📍 Kantor (Start & End)</strong><br/>
              Lat: {depotLatitude}<br/>
              Long: {depotLongitude}
            </div>
          </Popup>
        </Marker>

        {/* Stop markers */}
        {validStops.map((stop) => (
          <Marker
            key={stop.id}
            position={[stop.latitude, stop.longitude]}
            icon={createNumberedIcon(stop.stop_order, '#4F46E5')}
          >
            <Popup>
              <div style={{ fontFamily: "'Inter', system-ui, sans-serif", fontSize: '12px', maxWidth: '200px' }}>
                <strong>#{stop.stop_order} — {stop.request_code}</strong><br/>
                <span style={{ color: '#475569' }}>{stop.donor_name}</span><br/>
                <span style={{ color: '#94A3B8', fontSize: '11px' }}>{stop.address_text}</span>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default RouteMapPreview;
