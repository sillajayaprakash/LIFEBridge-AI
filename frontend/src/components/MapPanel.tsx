import React from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPinOff } from 'lucide-react';

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  color: 'red' | 'amber' | 'teal';
  label?: string;
  sublabel?: string;
}

interface MapPanelProps {
  markers: MapMarker[];
  heightClass?: string;
  onMarkerClick?: (id: string) => void;
}

const COLOR_HEX: Record<MapMarker['color'], string> = {
  red: '#DC2626',
  amber: '#D97706',
  teal: '#0D9488',
};

export const MapPanel: React.FC<MapPanelProps> = ({
  markers,
  heightClass = 'h-72',
  onMarkerClick,
}) => {
  const validMarkers = markers.filter(
    (m) =>
      typeof m.lat === 'number' &&
      typeof m.lng === 'number' &&
      !Number.isNaN(m.lat) &&
      !Number.isNaN(m.lng)
  );

  if (validMarkers.length === 0) {
    return (
      <div
        className={`w-full ${heightClass} rounded-xl border border-slate-200 bg-slate-50 flex flex-col items-center justify-center text-center p-4`}
      >
        <MapPinOff className="w-6 h-6 text-slate-400 mb-2" />
        <p className="text-xs font-semibold text-slate-700">
          No valid coordinates available
        </p>
        <p className="text-[11px] text-slate-500 mt-0.5">
          Markers appear only when incidents or resources have verified coordinates.
        </p>
      </div>
    );
  }

  const center: [number, number] = [validMarkers[0].lat, validMarkers[0].lng];

  return (
    <div
      className={`relative w-full ${heightClass} rounded-xl border border-slate-200 overflow-hidden z-0`}
    >
      <MapContainer
        center={center}
        zoom={12}
        scrollWheelZoom={false}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {validMarkers.map((m) => (
          <CircleMarker
            key={m.id}
            center={[m.lat, m.lng]}
            radius={9}
            pathOptions={{
              color: '#ffffff',
              weight: 2,
              fillColor: COLOR_HEX[m.color],
              fillOpacity: 0.9,
            }}
            eventHandlers={{
              click: () => onMarkerClick?.(m.id),
            }}
          >
            {(m.label || m.sublabel) && (
              <Popup>
                <div className="text-xs">
                  {m.label && <div className="font-semibold text-slate-900">{m.label}</div>}
                  {m.sublabel && <div className="text-slate-600 mt-0.5">{m.sublabel}</div>}
                </div>
              </Popup>
            )}
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
};
