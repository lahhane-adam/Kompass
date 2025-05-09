import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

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
          lon: pos.coords.longitude,
        });
      },
      (err) => console.warn('Geolocation failed:', err),
      { enableHighAccuracy: true }
    );
  }, []);

  useEffect(() => {
    const getRoute = async () => {
      if (!userLocation || !selectedBuilding?.geom?.coordinates) return;

      const coords = selectedBuilding.geom.coordinates[0];
      const [sumLon, sumLat] = coords.reduce(
        ([lonAcc, latAcc], [lon, lat]) => [lonAcc + lon, latAcc + lat],
        [0, 0]
      );
      const buildingLon = sumLon / coords.length;
      const buildingLat = sumLat / coords.length;

      const url = `http://localhost:5000/route/v1/foot/${userLocation.lon},${userLocation.lat};${buildingLon},${buildingLat}?overview=full&geometries=geojson`;

      try {
        const res = await fetch(url);
        const data = await res.json();
        if (data.code === 'Ok') {
          const route = data.routes[0];
          setRouteInfo({
            distance: route.distance,
            duration: route.duration,
          });
          setRouteCoords(route.geometry.coordinates.map(([lon, lat]) => [lat, lon]));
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

      {userLocation && (
        <p className="text-sm text-gray-600 text-center mb-2">
          Your location: {userLocation.lat.toFixed(5)}, {userLocation.lon.toFixed(5)}
        </p>
      )}

      <MapContainer center={center} zoom={17} style={{ height: '70vh', marginTop: '1rem' }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {userLocation && <Marker position={[userLocation.lat, userLocation.lon]}><Popup>You</Popup></Marker>}

        {selectedBuilding?.geom?.coordinates && (
          <Marker position={[selectedBuilding.geom.coordinates[0][0][1], selectedBuilding.geom.coordinates[0][0][0]]}>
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
