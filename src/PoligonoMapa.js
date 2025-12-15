import React from 'react';
import { MapContainer, TileLayer, Polygon } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

export default function PoligonoMapa({ geojson }) {
  if (!geojson) return null;
  let coords = [];
  try {
    // Soporta GeoJSON tipo Polygon y MultiPolygon
    if (geojson.type === 'Polygon') {
      coords = geojson.coordinates[0].map(([lng, lat]) => [lat, lng]);
    } else if (geojson.type === 'MultiPolygon') {
      coords = geojson.coordinates[0][0].map(([lng, lat]) => [lat, lng]);
    }
  } catch {
    return <div>GeoJSON inválido</div>;
  }
  if (!coords.length) return <div>Sin coordenadas</div>;
  return (
    <MapContainer center={coords[0]} zoom={15} style={{ height: 300, width: '100%', marginTop: 10 }}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Polygon positions={coords} pathOptions={{ color: 'blue' }} />
    </MapContainer>
  );
}
