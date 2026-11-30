import { CITY_COORDS } from '../data/locations';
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

  const getMarkerIcon = (item: MapItem) => {
    if (item.type === 'donation') return <Package className="w-5 h-5" />;
    if (item.type === 'volunteer') return <Truck className="w-5 h-5" />;
    return <Building2 className="w-5 h-5" />;
  };

  const getMarkerBg = (item: MapItem) => {
    if (item.type === 'donation') return 'bg-white border-2 border-[#B86F67]';
    if (item.type === 'volunteer') return 'bg-[#E59F1C] border-2 border-white animate-pulse';
    if (item.urgency === 'Urgent') return 'bg-[var(--danger-soft)] border-2 border-[var(--danger)]';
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
                'circle-color': '#B86F67',
                'circle-opacity': 0.12,
                'circle-stroke-color': '#B86F67',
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
              <span>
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
                <MapPin className="h-4 w-4 shrink-0" />
                <span className="break-words text-sm font-bold leading-snug text-[#1E3A5F]">{selectedItem.name}</span>
              </div>
              {selectedItem.subtitle && (
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{selectedItem.subtitle}</p>
              )}
              {selectedItem.urgency && (
                <span className={`inline-block mt-1 px-2 py-0.5 text-xs font-bold rounded-full ${
                  selectedItem.urgency === 'Urgent' ? 'bg-[var(--danger-soft)] text-[var(--danger-deep)]' :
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
export { CITY_COORDS } from '../data/locations';

export function getCityCoords(city: string): [number, number] {
  return CITY_COORDS[city] ?? DEFAULT_CENTER;
}