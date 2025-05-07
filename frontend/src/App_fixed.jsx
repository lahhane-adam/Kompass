
import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

function from3857ToWGS84(x, y) {
  const R = 6378137.0;
  const lon = (x / R) * (180 / Math.PI);
  const lat = (2 * Math.atan(Math.exp(y / R)) - Math.PI / 2) * (180 / Math.PI);
  return [lat, lon];
}

function BuildingSearch({ onSelect }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      return;
    }

    const fetchData = async () => {
      try {
        const res = await fetch(`/api/buildings?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data);
      } catch (err) {
        console.error('Search failed', err);
      }
    };

    fetchData();
  }, [query]);

  return (
    <div className="p-4">
      <input
        className="border rounded p-2 w-full"
        placeholder="Search buildings..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <ul className="mt-2">
        {results.map((b) => (
          <li
            key={b.id}
            className="border-b py-1 cursor-pointer hover:bg-gray-100"
            onClick={() => onSelect(b)}
          >
            {b.name}
          </li>
        ))}
      </ul>
    </div>
  );
}

function App() {
  const [userLocation, setUserLocation] = useState(null);
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [routeCoords, setRouteCoords] = useState([]);
  const [routeInfo, setRouteInfo] = useState(null);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude
        });
      },
      (err) => console.warn('Geolocation failed:', err),
      { enableHighAccuracy: true }
    );
  }, []);

  useEffect(() => {
    const getRoute = async () => {
      if (!userLocation || !selectedBuilding?.geom) return;

      const matches = selectedBuilding.geom.match(/[-\d.]+/g)?.map(Number);
      if (!matches || matches.length < 6) return;

      const coords = [];
      for (let i = 1; i < matches.length; i += 2) {
        coords.push([matches[i], matches[i + 1]]);
      }

      const [sumX, sumY] = coords.reduce(
        ([xAcc, yAcc], [x, y]) => [xAcc + x, yAcc + y],
        [0, 0]
      );
      const centroidX = sumX / coords.length;
      const centroidY = sumY / coords.length;

      const [lat, lon] = from3857ToWGS84(centroidX, centroidY);

      const url = `http://localhost:5000/route/v1/foot/${userLocation.lon},${userLocation.lat};${lon},${lat}?overview=full&geometries=geojson`;

      try {
        const res = await fetch(url);
        const data = await res.json();
        if (data.code === 'Ok') {
          const route = data.routes[0];
          setRouteCoords(route.geometry.coordinates.map(([lng, lat]) => [lat, lng]));
          setRouteInfo({
            distance: route.distance,
            duration: route.duration
          });
        }
      } catch (err) {
        console.error('Routing failed', err);
      }
    };

    getRoute();
  }, [userLocation, selectedBuilding]);

  const center = userLocation ? [userLocation.lat, userLocation.lon] : [33.5355, -5.1032];

  return (
    <main className="min-h-screen bg-gray-50 p-4">
      <h1 className="text-2xl font-bold mb-4 text-center">Campus Building Search</h1>
      <BuildingSearch onSelect={setSelectedBuilding} />

      <MapContainer center={center} zoom={17} style={{ height: '70vh', marginTop: '1rem' }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {selectedBuilding && selectedBuilding.geom && (
          <Marker position={from3857ToWGS84(...selectedBuilding.geom.match(/[-\d.]+/g).slice(1, 3).map(Number))}>
            <Popup>{selectedBuilding.name}</Popup>
          </Marker>
        )}

        {routeCoords.length > 0 && <Polyline positions={routeCoords} color="blue" />}
      </MapContainer>

      {selectedBuilding && routeInfo && (
        <div className="text-center mt-4">
          <p className="text-lg font-medium">Selected: {selectedBuilding.name}</p>
          <p className="mt-2 text-sm text-green-700">
            Distance: {Math.round(routeInfo.distance)} meters – Time: {Math.round(routeInfo.duration)} sec
          </p>
        </div>
      )}
    </main>
  );
}

export default App;
