import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { type DeliveryRecord } from '../../services/salesService';

// Fix for default marker icons in Leaflet with React
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface DeliveryMapProps {
    deliveries: DeliveryRecord[];
}

// Simple coordinate database for common Czech cities to avoid requiring a Geocoding API key immediately
const CITY_COORDS: Record<string, [number, number]> = {
    'Praha': [50.0755, 14.4378],
    'Brno': [49.1951, 16.6068],
    'Ostrava': [49.8209, 18.2625],
    'Plzeň': [49.7384, 13.3736],
    'Liberec': [50.7671, 15.0562],
    'Olomouc': [49.5938, 17.2509],
    'České Budějovice': [48.9745, 14.4743],
    'Hradec Králové': [50.2104, 15.8252],
    'Ústí nad Labem': [50.6607, 14.0322],
    'Pardubice': [50.0343, 15.7766],
    'Zlín': [49.2262, 17.6698],
    'Havířov': [49.7788, 18.4374],
    'Kladno': [50.1473, 14.1028],
    'Most': [50.503, 13.636],
    'Opava': [49.9387, 17.9026],
    'Frýdek-Místek': [49.6835, 18.3485],
    'Karviná': [49.854, 18.541],
    'Jihlava': [49.3961, 15.5912],
    'Teplice': [50.6403, 13.8245],
    'Děčín': [50.781, 14.214],
    'Karlovy Vary': [50.2319, 12.872],
};

export const DeliveryMap: React.FC<DeliveryMapProps> = ({ deliveries }) => {
    const [markers, setMarkers] = useState<{ pos: [number, number], d: DeliveryRecord }[]>([]);

    useEffect(() => {
        const newMarkers = deliveries.map(d => {
            const city = d.deliveryCity || '';
            const coords = CITY_COORDS[city] || [50.0, 14.4]; // Default to center of CR if unknown
            // Small jitter to prevent overlapping
            return {
                pos: [coords[0] + (Math.random() - 0.5) * 0.05, coords[1] + (Math.random() - 0.5) * 0.05] as [number, number],
                d
            };
        });
        setMarkers(newMarkers);
    }, [deliveries]);

    return (
        <div className="h-[500px] w-full rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
            <MapContainer center={[49.8, 15.5]} zoom={7} scrollWheelZoom={true} style={{ height: '100%', width: '100%', background: '#050505' }}>
                <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                />
                {markers.map((m, i) => (
                    <Marker key={i} position={m.pos}>
                        <Popup>
                            <div className="p-1 font-outfit">
                                <h4 className="font-black text-xs uppercase mb-1">{m.d.item}</h4>
                                <p className="text-[10px] text-gray-600 mb-1">{m.d.customerName}</p>
                                <p className="text-[9px] font-bold text-orange uppercase">{m.d.deliveryCity}</p>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
};
