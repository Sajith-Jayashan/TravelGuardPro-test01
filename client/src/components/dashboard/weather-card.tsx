import { CloudSun, MapPin } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { CountryData } from "@/types/api";
import { useState } from "react";

interface WeatherCardProps {
    weather?: CountryData['weather'];
    location?: string;
    date?: Date;
}

function getWeatherBackground(description: string): string {
    const desc = description.toLowerCase();
    if (desc.includes('rain') || desc.includes('drizzle') || desc.includes('shower')) return '/weather/rain.png';
    if (desc.includes('cloud') || desc.includes('overcast')) return '/weather/clouds.png';
    if (desc.includes('snow') || desc.includes('sleet')) return '/weather/rain.png'; // Fallback to rain for now
    if (desc.includes('storm') || desc.includes('thunder')) return '/weather/rain.png'; // Fallback to rain
    if (desc.includes('mist') || desc.includes('fog') || desc.includes('haze')) return '/weather/clouds.png'; // Fallback to clouds
    return '/weather/clear.png'; // Default to clear
}

export function WeatherCard({ weather, location, date }: WeatherCardProps) {
    const [isCelsius, setIsCelsius] = useState(true);

    if (!weather) return null;

    const convertTemp = (temp: number) => {
        if (isCelsius) return temp;
        return Math.round((temp * 9 / 5) + 32);
    };

    const unit = isCelsius ? "°C" : "°F";

    return (
        <div className="relative overflow-hidden rounded-3xl text-white p-6 h-[250px] flex flex-col justify-between group">
            {/* Background Image */}
            <div className="absolute inset-0 z-0">
                <img
                    src={getWeatherBackground(weather.description)}
                    alt={weather.description}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" />
            </div>

            <div className="flex justify-between items-start z-10">
                <div className="flex items-center gap-2 bg-black/30 backdrop-blur-md px-3 py-1.5 rounded-full text-sm border border-white/10">
                    <MapPin className="w-4 h-4" />
                    <span>{location || weather.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm font-medium bg-black/30 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                    <span className={isCelsius ? "text-white" : "text-white/50"}>C</span>
                    <Switch
                        checked={!isCelsius}
                        onCheckedChange={(checked) => setIsCelsius(!checked)}
                        className="data-[state=checked]:bg-white/20 data-[state=unchecked]:bg-white/20"
                    />
                    <span className={!isCelsius ? "text-white" : "text-white/50"}>F</span>
                </div>
            </div>

            <div className="flex justify-between items-end z-10">
                <div>
                    <p className="text-sm text-gray-100 mb-1 font-medium capitalize">{weather.description}</p>
                    <p className="text-xs text-gray-300 mb-4">
                        {date ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : "Now"}
                    </p>
                    <div className="text-6xl font-bold mb-2 tracking-tighter">
                        {convertTemp(weather.temperature)}{unit}
                    </div>
                    <p className="text-sm text-gray-300">Feels like {convertTemp(weather.feelsLike)}°</p>
                </div>
                <div className="flex flex-col items-end">
                    <CloudSun className="w-16 h-16 text-yellow-400 mb-2 drop-shadow-lg" />
                    <p className="text-sm font-medium drop-shadow-md">High: {convertTemp(weather.forecast[0]?.highTemp)}°</p>
                    <p className="text-sm font-medium drop-shadow-md">Low: {convertTemp(weather.forecast[0]?.lowTemp)}°</p>
                </div>
            </div>
        </div>
    );
}
