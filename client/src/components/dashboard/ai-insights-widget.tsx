import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wind, Thermometer, Heart, Eye, TrendingUp, Shield, Phone } from "lucide-react";
import { CountryData } from "@/types/api";

interface AIInsightsWidgetProps {
    data?: CountryData;
}

export function AIInsightsWidget({ data }: AIInsightsWidgetProps) {
    if (!data) return null;

    // Helper to generate insights based on data
    const getAirQualityInsight = (aqi: number) => {
        if (aqi <= 50) return "Air quality is Good. Perfect for outdoor activities.";
        if (aqi <= 100) return "Air quality is Moderate. Sensitive individuals should reduce intense outdoor exercise.";
        return "Air quality is Unhealthy. It is recommended to wear a mask outdoors.";
    };

    const getWeatherInsight = (temp: number, humidity: number) => {
        let tempDesc = temp > 25 ? "warm" : temp < 15 ? "cool" : "mild";
        let humidityDesc = humidity > 70 ? "high humidity" : "comfortable humidity";
        return `Expect ${tempDesc} temperatures with ${humidityDesc}. Stay hydrated.`;
    };

    const getHealthInsight = (uv: number, humidity: number) => {
        let uvRisk = uv > 7 ? "Very High" : uv > 5 ? "High" : uv > 2 ? "Moderate" : "Low";
        return `UV risk is ${uvRisk}. ${humidity > 70 ? "High humidity requires good hydration." : "Conditions are generally comfortable."}`;
    };

    const getEnvironmentInsight = (windSpeed: number, cloudiness: number) => {
        let windDesc = windSpeed > 20 ? "strong winds" : "a gentle breeze";
        let skyDesc = cloudiness > 50 ? "Overcast skies" : "Clear skies";
        return `${skyDesc} and ${windDesc} create the current environment.`;
    };

    // Calculate a simple "Livability Score" for demo purposes
    const calculateLivability = () => {
        let score = 100;
        if (data.airQuality.aqi > 50) score -= 10;
        if (data.airQuality.aqi > 100) score -= 20;
        if (data.weather.temperature > 35 || data.weather.temperature < 0) score -= 10;
        if (data.weather.humidity > 80) score -= 5;
        return Math.max(0, score);
    };

    return (
        <Card className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border-none shadow-xl h-full text-white overflow-hidden relative">
            {/* Decorative background elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -ml-32 -mb-32 pointer-events-none" />

            <CardHeader className="pb-2 relative z-10">
                <CardTitle className="text-xl font-bold text-white flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-emerald-400" />
                    AI Insights
                </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-5 p-6 relative z-10">

                {/* Air Quality */}
                <div className="flex gap-4 items-start group">
                    <div className="mt-1 p-2 rounded-lg bg-blue-500/20 group-hover:bg-blue-500/30 transition-colors">
                        <Wind className="h-5 w-5 text-blue-400" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-sm text-blue-100">Air Quality</h3>
                        <p className="text-xs text-slate-300 leading-relaxed mt-1">
                            {getAirQualityInsight(data.airQuality.aqi)} <span className="font-mono text-blue-300">(AQI {data.airQuality.aqi})</span>
                        </p>
                    </div>
                </div>

                {/* Weather */}
                <div className="flex gap-4 items-start group">
                    <div className="mt-1 p-2 rounded-lg bg-orange-500/20 group-hover:bg-orange-500/30 transition-colors">
                        <Thermometer className="h-5 w-5 text-orange-400" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-sm text-orange-100">Weather</h3>
                        <p className="text-xs text-slate-300 leading-relaxed mt-1">
                            {getWeatherInsight(data.weather.temperature, data.weather.humidity)}
                        </p>
                    </div>
                </div>

                {/* Health */}
                <div className="flex gap-4 items-start group">
                    <div className="mt-1 p-2 rounded-lg bg-red-500/20 group-hover:bg-red-500/30 transition-colors">
                        <Heart className="h-5 w-5 text-red-400" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-sm text-red-100">Health</h3>
                        <p className="text-xs text-slate-300 leading-relaxed mt-1">
                            {getHealthInsight(data.uvIndex.current, data.weather.humidity)}
                        </p>
                    </div>
                </div>

                {/* Environment */}
                <div className="flex gap-4 items-start group">
                    <div className="mt-1 p-2 rounded-lg bg-emerald-500/20 group-hover:bg-emerald-500/30 transition-colors">
                        <Eye className="h-5 w-5 text-emerald-400" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-sm text-emerald-100">Environment</h3>
                        <p className="text-xs text-slate-300 leading-relaxed mt-1">
                            {getEnvironmentInsight(data.weather.windSpeed, data.weather.cloudiness)}
                        </p>
                    </div>
                </div>

                {/* Overall */}
                <div className="flex gap-4 items-start group">
                    <div className="mt-1 p-2 rounded-lg bg-purple-500/20 group-hover:bg-purple-500/30 transition-colors">
                        <TrendingUp className="h-5 w-5 text-purple-400" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-sm text-purple-100">Overall Score</h3>
                        <p className="text-xs text-slate-300 leading-relaxed mt-1">
                            Livability is good. Score: <span className="font-bold text-white">{calculateLivability()}/100</span>.
                        </p>
                    </div>
                </div>

                {/* Emergency Contacts */}
                <div className="pt-4 mt-2 border-t border-white/10">
                    <h3 className="font-semibold text-xs text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Shield className="w-3 h-3" /> Emergency Contacts
                    </h3>
                    <div className="grid grid-cols-3 gap-2">
                        <div className="flex flex-col items-center p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors border border-white/5">
                            <Shield className="h-3 w-3 text-red-400 mb-1" />
                            <span className="text-[10px] text-slate-400 font-medium">Police</span>
                            <span className="text-xs font-bold text-white">{data.emergencyContacts.police}</span>
                        </div>
                        <div className="flex flex-col items-center p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors border border-white/5">
                            <Heart className="h-3 w-3 text-green-400 mb-1" />
                            <span className="text-[10px] text-slate-400 font-medium">Medical</span>
                            <span className="text-xs font-bold text-white">{data.emergencyContacts.medical}</span>
                        </div>
                        <div className="flex flex-col items-center p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors border border-white/5">
                            <Phone className="h-3 w-3 text-blue-400 mb-1" />
                            <span className="text-[10px] text-slate-400 font-medium">Tourist</span>
                            <span className="text-xs font-bold text-white">{data.emergencyContacts.tourist}</span>
                        </div>
                    </div>
                </div>

            </CardContent>
        </Card>
    );
}
