import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect } from 'react';

// Fix for default marker icon
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MapWidgetProps {
    lat?: number;
    lng?: number;
    locationName?: string;
}

function MapUpdater({ lat, lng }: { lat: number; lng: number }) {
    const map = useMap();
    useEffect(() => {
        map.flyTo([lat, lng], 6, { duration: 2 });
    }, [lat, lng, map]);
    return null;
}

export function MapWidget({ lat = 6.9271, lng = 79.8612, locationName = "Colombo, Sri Lanka" }: MapWidgetProps) {
    const position: [number, number] = [lat, lng];

    return (
        <div className="relative rounded-3xl overflow-hidden h-[250px] bg-slate-100 border border-border">
            <MapContainer center={position} zoom={6} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={position}>
                    <Popup>
                        {locationName}
                    </Popup>
                </Marker>
                <MapUpdater lat={lat} lng={lng} />
            </MapContainer>
        </div>
    );
}
