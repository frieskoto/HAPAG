import React, { useState } from 'react';
import Map, { Layer, Marker, NavigationControl, Popup, Source } from 'react-map-gl/maplibre';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Package, Building2, Truck, MapPin } from 'lucide-react';

export interface MapItem {
  id: string;
  lng: number;
  lat: number;
  name: string;
  subtitle?: string;
  type: 'donation' | 'organization' | 'volunteer';
  urgency?: 'Urgent' | 'Moderate' | 'Low';
  onClick?: () => void;
}

interface MapViewProps {
  center: [number, number];
  zoom?: number;
  items: MapItem[];
  radiusKm?: number;
  radiusCenter?: [number, number];
  initialPopup?: boolean;
  style?: React.CSSProperties;
  className?: string;
}

const DEFAULT_CENTER: [number, number] = [121.0244, 14.5995]; // Metro Manila center

export function MapView({
  center = DEFAULT_CENTER,
  zoom = 12,
  items = [],
  radiusKm,
  radiusCenter,
  initialPopup = true,
  style,
  className,
}: MapViewProps) {
  const ringCenter = radiusCenter ?? center;
  const [selectedItemId, setSelectedItemId] = useState<string | null>(() =>
    initialPopup ? items[0]?.id ?? null : null
  );
  const selectedItem = items.find((item) => item.id === selectedItemId);

  const getMarkerColor = (item: MapItem) => {
    if (item.type === 'donation') return '#DC4C3E';
    if (item.type === 'volunteer') return '#E59F1C';
    if (item.urgency === 'Urgent') return '#DC4C3E';
    if (item.urgency === 'Moderate') return '#E59F1C';
    return '#1E3A5F';
  };

  const getMarkerIcon = (item: MapItem) => {
    if (item.type === 'donation') return <Package className="w-5 h-5" />;
    if (item.type === 'volunteer') return <Truck className="w-5 h-5" />;
    return <Building2 className="w-5 h-5" />;
  };

  const getMarkerBg = (item: MapItem) => {
    if (item.type === 'donation') return 'bg-white border-2 border-[#DC4C3E]';
    if (item.type === 'volunteer') return 'bg-[#E59F1C] border-2 border-white animate-pulse';
    if (item.urgency === 'Urgent') return 'bg-[#FEF2F2] border-2 border-[#DC4C3E]';
    if (item.urgency === 'Moderate') return 'bg-[#FFFBEB] border-2 border-[#E59F1C]';
    return 'bg-[#EFF6FF] border-2 border-[#1E3A5F]';
  };

  return (
    <div className={className} style={{ width: '100%', height: '100%', borderRadius: '8px', ...style }}>
      <Map
        initialViewState={{
          longitude: center[0],
          latitude: center[1],
          zoom,
        }}
        mapStyle="https://basemaps.cartocdn.com/gl/positron-gl-style/style.json"
        workerUrl={maplibreWorkerUrl}
        style={{ width: '100%', height: '100%', borderRadius: '8px' }}
      >
        {/* SmartMatch Radius Ring */}
        {radiusKm && radiusKm > 0 && (
          <Source
            id="smartmatch-radius"
            type="geojson"
            data={{
              type: 'Feature',
              geometry: { type: 'Point', coordinates: ringCenter },
              properties: { radius: radiusKm * 1000 },
            }}
          >
            <Layer
              id="smartmatch-radius-ring"
              type="circle"
              paint={{
                'circle-radius': ['*', ['get', 'radius'], 0.000009],
                'circle-color': '#DC4C3E',
                'circle-opacity': 0.12,
                'circle-stroke-color': '#DC4C3E',
                'circle-stroke-width': 2,
              }}
            />
          </Source>
        )}

        {/* Markers */}
        {items.map((item) => (
          <Marker key={item.id} longitude={item.lng} latitude={item.lat}>
            <button
              type="button"
              aria-label={`Show details for ${item.name}`}
              aria-pressed={selectedItemId === item.id}
              className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full shadow-sm transition-transform hover:scale-105 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4655A] focus-visible:ring-offset-2 ${getMarkerBg(item)} ${
                selectedItemId === item.id ? 'ring-2 ring-[#1E3A5F] ring-offset-2' : ''
              }`}
              onClick={(event) => {
                event.stopPropagation();
                setSelectedItemId(item.id);
                item.onClick?.();
              }}
              title={item.name}
            >
              <span style={{ color: item.type === 'volunteer' ? 'white' : getMarkerColor(item) }}>
                {getMarkerIcon(item)}
              </span>
            </button>
          </Marker>
        ))}

        {selectedItem && (
          <Popup
            key={`popup-${selectedItem.id}`}
            longitude={selectedItem.lng}
            latitude={selectedItem.lat}
            anchor="top"
            offset={[0, -30]}
            closeButton
            closeOnClick={false}
            onClose={() => setSelectedItemId(null)}
          >
            <div className="min-w-[180px] max-w-[240px] rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 shadow-lg">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0" style={{ color: getMarkerColor(selectedItem) }} />
                <span className="break-words text-sm font-bold leading-snug text-[#1E3A5F]">{selectedItem.name}</span>
              </div>
              {selectedItem.subtitle && (
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{selectedItem.subtitle}</p>
              )}
              {selectedItem.urgency && (
                <span className={`inline-block mt-1 px-2 py-0.5 text-xs font-bold rounded-full ${
                  selectedItem.urgency === 'Urgent' ? 'bg-[#FEE2E2] text-[#A8372B]' :
                  selectedItem.urgency === 'Moderate' ? 'bg-[#FFFBEB] text-[#8A5A0A]' :
                  'bg-[#DBEAFE] text-[#1E3A5F]'
                }`}>
                  {selectedItem.urgency}
                </span>
              )}
            </div>
          </Popup>
        )}

        <NavigationControl position="top-right" showCompass={false} />
      </Map>
    </div>
  );
}

// Helper to convert city name to approximate Metro Manila coordinates
export const CITY_COORDS: Record<string, [number, number]> = {
  'Makati': [121.0244, 14.5547],
  'Taguig': [121.0509, 14.5176],
  'Pasay': [120.9934, 14.5378],
  'Mandaluyong': [121.0285, 14.5794],
  'Manila': [120.9842, 14.5995],
  'Quezon City': [121.0509, 14.6760],
  'San Juan': [121.0332, 14.6025],
  'Pasig': [121.0804, 14.5764],
  'Marikina': [121.1009, 14.6309],
  'Caloocan': [120.9780, 14.6507],
  'Valenzuela': [120.9667, 14.7000],
  'Malabon': [120.9583, 14.6667],
  'Navotas': [120.9417, 14.6833],
  'Las Piñas': [120.9833, 14.4500],
  'Parañaque': [121.0167, 14.4667],
  'Muntinlupa': [121.0500, 14.3833],
  'Pateros': [121.0667, 14.5333],
  'Metro Manila': [121.0244, 14.5995],
};

export function getCityCoords(city: string): [number, number] {
  return CITY_COORDS[city] ?? DEFAULT_CENTER;
}