import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';

export default function CampusMap() {
  return (
    <MapContainer center={[33.5402, -5.1069]} zoom={17} style={{ height: '100vh', width: '100%' }}>
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[33.5402, -5.1069]}>
        <Popup>Your Campus</Popup>
      </Marker>
    </MapContainer>
  );
}
