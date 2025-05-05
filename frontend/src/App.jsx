import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import './App.css';

function App() {
  return (
    <div className="App">
      <MapContainer
        center={[33.5412, -5.1056]}
        zoom={17}
        className="leaflet-container"
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[33.5412, -5.1056]}>
          <Popup>Campus Center</Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}

export default App;
