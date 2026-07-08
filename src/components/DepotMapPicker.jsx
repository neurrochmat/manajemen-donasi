import React, { useEffect, useRef, useMemo, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix default marker icon issue with bundlers (Vite/Webpack)
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Custom depot marker icon (blue pin with slightly larger size for visibility)
const depotIcon = new L.Icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [30, 45],
  iconAnchor: [15, 45],
  popupAnchor: [1, -34],
  shadowSize: [45, 45],
});

/**
 * Reverse geocode coordinates to an address string using OpenStreetMap Nominatim.
 * @param {number} lat
 * @param {number} lng
 * @returns {Promise<string>}
 */
const reverseGeocode = async (lat, lng) => {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=id`,
      { headers: { 'User-Agent': 'DonationManagementSystem/1.0' } }
    );
    if (!res.ok) return '';
    const data = await res.json();
    return data.display_name || '';
  } catch {
    return '';
  }
};

/**
 * Forward geocode an address string to coordinates using Nominatim.
 * @param {string} query
 * @returns {Promise<{lat: number, lng: number, display_name: string} | null>}
 */
export const forwardGeocode = async (query) => {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(query)}&limit=1&accept-language=id`,
      { headers: { 'User-Agent': 'DonationManagementSystem/1.0' } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
        display_name: data[0].display_name,
      };
    }
    return null;
  } catch {
    return null;
  }
};

/**
 * Inner component that recenter the map when the center prop changes.
 */
const RecenterMap = ({ lat, lng }) => {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) {
      map.setView([lat, lng], map.getZoom(), { animate: true });
    }
  }, [lat, lng, map]);
  return null;
};

/**
 * Inner component that handles map click events.
 */
const ClickHandler = ({ onMapClick }) => {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

/**
 * DepotMapPicker — an interactive Leaflet map for selecting a depot location.
 *
 * Props:
 * - latitude {number|string}   Current latitude
 * - longitude {number|string}  Current longitude
 * - onLocationChange {function} Callback: ({ lat, lng, address }) => void
 */
const DepotMapPicker = ({ latitude, longitude, onLocationChange }) => {
  const markerRef = useRef(null);

  const lat = parseFloat(latitude) || -6.99;
  const lng = parseFloat(longitude) || 110.42;

  const position = useMemo(() => [lat, lng], [lat, lng]);

  const handlePositionSelected = useCallback(
    async (newLat, newLng) => {
      const address = await reverseGeocode(newLat, newLng);
      onLocationChange({
        lat: newLat.toFixed(7),
        lng: newLng.toFixed(7),
        address,
      });
    },
    [onLocationChange]
  );

  const handleMapClick = useCallback(
    (clickLat, clickLng) => {
      handlePositionSelected(clickLat, clickLng);
    },
    [handlePositionSelected]
  );

  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current;
        if (marker) {
          const pos = marker.getLatLng();
          handlePositionSelected(pos.lat, pos.lng);
        }
      },
    }),
    [handlePositionSelected]
  );

  return (
    <div className="depot-map-container" style={{ height: '350px', width: '100%' }}>
      <MapContainer
        center={position}
        zoom={15}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker
          position={position}
          icon={depotIcon}
          draggable={true}
          ref={markerRef}
          eventHandlers={eventHandlers}
        />
        <ClickHandler onMapClick={handleMapClick} />
        <RecenterMap lat={lat} lng={lng} />
      </MapContainer>
    </div>
  );
};

export default DepotMapPicker;
