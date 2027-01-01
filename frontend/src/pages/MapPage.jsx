import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useNavigate } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import BuildingSearch from '../components/BuildingSearch';
import Logo from '../components/Logo';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const CAMPUS = { lat: 33.5392972, lon: -5.1081985 }; // fallback start point

const MapPage = () => {
  const [isFallback, setIsFallback] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [routeCoords, setRouteCoords] = useState([]);
  const [routeInfo, setRouteInfo] = useState(null);
  const navigate = useNavigate();

  // Use the real location when within 3 km of campus
  const locate = (lat, lon) => {
    const onCampus = lat != null && L.latLng(lat, lon).distanceTo([CAMPUS.lat, CAMPUS.lon]) < 3000;
    setUserLocation(onCampus ? { lat, lon } : CAMPUS);
    setIsFallback(!onCampus);
  };

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        locate(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        console.warn('Geolocation failed:', err.message); locate();
      },
      { enableHighAccuracy: true }
    );
  }, []);
  

  useEffect(() => {
    const getRoute = async () => {
      if (!userLocation || !selectedBuilding?.geom?.coordinates) return;
  
      const coords = selectedBuilding.geom.coordinates[0];
      if (!Array.isArray(coords) || coords.length === 0) return;
  
      const [sumLon, sumLat] = coords.reduce(
        ([lonAcc, latAcc], [lon, lat]) => [lonAcc + lon, latAcc + lat],
        [0, 0]
      );
      const buildingLon = sumLon / coords.length;
      const buildingLat = sumLat / coords.length;
  
      const url = `/api/route?from=${userLocation.lon},${userLocation.lat}&to=${buildingLon},${buildingLat}`;
  
      try {
        const res = await fetch(url);
        const data = await res.json();
        if (data.code === 'Ok') {
          const route = data.routes[0];
          setRouteInfo({
            distance: route.distance,
            duration: route.duration,
          });
  
          if (Array.isArray(route.geometry?.coordinates)) {
            setRouteCoords(route.geometry.coordinates.map(([lon, lat]) => [lat, lon]));
          } else {
            console.warn('Invalid geometry format in route:', route.geometry);
            setRouteCoords([]);
          }
        } else {
          console.warn('Route calculation failed:', data.message);
          setRouteCoords([]);
        }
      } catch (err) {
        console.error('Routing failed:', err);
      }
    };
  
    getRoute();
  }, [userLocation, selectedBuilding]);
  
  const center = userLocation ? [userLocation.lat, userLocation.lon] : [33.5355, -5.1032];

  return (
    <PageTransition>
      <div className="min-h-screen bg-gray-100 p-4">
        <header className="mb-4 text-center">
          <Logo />
          <h1 className="text-2xl font-bold mt-2 text-gray-800">Campus Navigation</h1>
        </header>

        <BuildingSearch onSelect={setSelectedBuilding} />

        {userLocation && (
          <p className="text-sm text-center text-gray-600 mt-2">
            {isFallback ? "Off campus or location unavailable, starting from: " : "Your location: "}{userLocation.lat.toFixed(5)}, {userLocation.lon.toFixed(5)}
          </p>
        )}

        <MapContainer
        center={userLocation ? [userLocation.lat, userLocation.lon] : [33.5355, -5.1032]}
        zoom={17}
        style={{ height: '65vh', marginTop: '1rem' }}
        key={userLocation ? `${userLocation.lat}-${userLocation.lon}` : 'default'}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

          {userLocation && (
            <Marker position={[userLocation.lat, userLocation.lon]}>
              <Popup>You are here</Popup>
            </Marker>
          )}

          {selectedBuilding?.geom?.coordinates && (
            <Marker
              position={[
                selectedBuilding.geom.coordinates[0][0][1],
                selectedBuilding.geom.coordinates[0][0][0],
              ]}
            >
              <Popup>{selectedBuilding.name}</Popup>
            </Marker>
          )}

          {routeCoords.length > 0 && <Polyline positions={routeCoords} color="blue" />}
        </MapContainer>

        {selectedBuilding && routeInfo && (
          <div className="mt-4 text-center">
            <p className="text-lg font-medium">Selected: {selectedBuilding.name}</p>
            <p className="text-sm text-green-700 mt-1">
              Distance: {Math.round(routeInfo.distance)} meters – Time: {Math.round(routeInfo.duration)} sec
            </p>
          </div>
        )}
      </div>
      <div className="fixed bottom-6 right-6 z-[1000]">
      <button
        onClick={() => navigate('/schedule')}
        className="bg-lime-600 hover:bg-lime-700 text-white px-5 py-3 rounded-full shadow-lg transition"
          >
            Ask Smart Scheduler
          </button>
        </div>
    </PageTransition>
  );
};

export default MapPage;
