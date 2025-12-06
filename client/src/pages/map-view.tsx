
import { Sidebar } from "@/components/dashboard/sidebar";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { TravelRecord } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Trash2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Fix for default marker icon
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";
import { CountryData } from "@shared/schema";

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

export default function MapView() {
    const { toast } = useToast();
    const queryClient = useQueryClient();

    const { data: records, isLoading } = useQuery<TravelRecord[]>({
        queryKey: ["/api/records"],
    });

    const deleteMutation = useMutation({
        mutationFn: async () => {
            await apiRequest("DELETE", "/api/records");
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/records"] });
            toast({
                title: "History Cleared",
                description: "All travel history and map points have been removed.",
            });
        },
        onError: () => {
            toast({
                title: "Error",
                description: "Failed to clear history.",
                variant: "destructive",
            });
        },
    });

    return (
        <div className="min-h-screen bg-background flex">
            <Sidebar />
            <main className="flex-1 ml-64 relative h-screen">
                <div className="absolute top-4 left-4 z-[1000] bg-white/90 backdrop-blur p-4 rounded-xl shadow-lg max-w-sm border border-slate-200">
                    <h1 className="text-xl font-bold mb-1 text-slate-800">Travel Map</h1>
                    <p className="text-sm text-slate-500 mb-3">Locations from your search history.</p>

                    <Button
                        variant="destructive"
                        size="sm"
                        className="w-full"
                        onClick={() => deleteMutation.mutate()}
                        disabled={deleteMutation.isPending || !records || records.length === 0}
                    >
                        {deleteMutation.isPending ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                            <Trash2 className="h-4 w-4 mr-2" />
                        )}
                        Clear History & Points
                    </Button>
                </div>

                <MapContainer
                    center={[20, 0]}
                    zoom={2}
                    scrollWheelZoom={true}
                    style={{ height: '100%', width: '100%' }}
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {!isLoading && records?.map((record, idx) => {
                        const data = record.data as CountryData;
                        return (
                            <Marker key={idx} position={[data.country.coordinates.lat, data.country.coordinates.lng]}>
                                <Popup>
                                    <div className="p-1">
                                        <h3 className="font-bold text-lg mb-1">{record.countryName}</h3>
                                        <div className="text-sm space-y-1">
                                            <p>🌡️ {Math.round(data.weather.temperature)}°C, {data.weather.description}</p>
                                            <p>🛡️ Safety: {data.safety.level}</p>
                                            <p className="text-xs text-slate-500 mt-2">Searched on {new Date(record.searchTimestamp).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                </Popup>
                            </Marker>
                        );
                    })}
                </MapContainer>
            </main>
        </div>
    );
}
