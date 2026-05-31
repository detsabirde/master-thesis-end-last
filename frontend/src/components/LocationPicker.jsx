import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet icons (they often break in React without this)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// A subset of major Wilaya centers for the demonstration
const WILAYA_CENTERS = {
  'Alger': [36.7538, 3.0588],
  'Oran': [35.6987, -0.6308],
  'Constantine': [36.3650, 6.6147],
  'Annaba': [36.9000, 7.7667],
  'Blida': [36.4700, 2.8277],
  'Batna': [35.5559, 6.1741],
  'Djelfa': [34.6667, 3.2500],
  'Sétif': [36.1898, 5.4137],
  'Sidi Bel Abbès': [35.1899, -0.6308],
  'Biskra': [34.8500, 5.7333],
  'Tébessa': [35.4041, 8.1242],
  'Tiaret': [35.3710, 1.3169],
  'Ouargla': [31.9525, 5.3250],
  'Béjaïa': [36.7500, 5.0500],
  'Skikda': [36.8761, 5.9056],
  'Tlemcen': [34.8783, -1.3150],
  'Béchar': [31.6167, -2.2167],
  'Médéa': [36.2641, 2.7539],
  'Touggourt': [33.1000, 6.0667],
  'Ghardaïa': [32.4909, 3.6734],
  'Chlef': [36.1667, 1.3333],
  'Tamanrasset': [22.7850, 5.5228],
  // ... fallback center (middle of Algeria)
  'default': [28.0339, 1.6596],
};

function MapController({ selectedWilaya, coordinates, setCoordinates }) {
  const map = useMap();

  // Fly to Wilaya when selected
  useEffect(() => {
    if (selectedWilaya) {
      const center = WILAYA_CENTERS[selectedWilaya] || WILAYA_CENTERS['default'];
      const zoom = WILAYA_CENTERS[selectedWilaya] ? 12 : 5; // Zoom out if default
      map.flyTo(center, zoom, { duration: 1.5 });
    }
  }, [selectedWilaya, map]);

  // Handle clicks to drop pin
  useMapEvents({
    click(e) {
      setCoordinates({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });

  return coordinates.lat && coordinates.lng ? (
    <Marker 
      position={[coordinates.lat, coordinates.lng]} 
      draggable={true}
      eventHandlers={{
        dragend: (e) => {
          const marker = e.target;
          const pos = marker.getLatLng();
          setCoordinates({ lat: pos.lat, lng: pos.lng });
        },
      }}
    />
  ) : null;
}

export default function LocationPicker({ selectedWilaya, coordinates, setCoordinates }) {
  // Default map start
  const defaultCenter = coordinates.lat && coordinates.lng 
    ? [coordinates.lat, coordinates.lng] 
    : WILAYA_CENTERS['default'];
  const defaultZoom = coordinates.lat && coordinates.lng ? 14 : 5;

  return (
    <div style={{ position: 'relative', width: '100%', height: '300px', borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid var(--glass-border)', marginTop: 8 }}>
      <MapContainer
        center={defaultCenter}
        zoom={defaultZoom}
        style={{ width: '100%', height: '100%' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />
        <MapController 
          selectedWilaya={selectedWilaya} 
          coordinates={coordinates} 
          setCoordinates={setCoordinates} 
        />
      </MapContainer>

      {/* Overlay Instructions */}
      <div style={{
        position: 'absolute',
        top: 10,
        left: 10,
        zIndex: 400, // Above leaflet
        background: 'rgba(255, 255, 255, 0.90)',
        backdropFilter: 'blur(8px)',
        border: '1px solid var(--glass-border)',
        padding: '8px 12px',
        borderRadius: 'var(--radius-sm)',
        fontSize: '12px',
        color: 'var(--text-secondary)',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--accent)' }}>touch_app</span>
        Click anywhere to drop your company pin
      </div>
    </div>
  );
}
