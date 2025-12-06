import { Area, AreaChart, XAxis, CartesianGrid } from "recharts";
import { CountryData } from "@/types/api";

interface AirQualityWidgetProps {
    data?: CountryData['airQuality'];
}

export function AirQualityWidget({ data }: AirQualityWidgetProps) {
    if (!data) return null;

    return (

        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-6 border border-white/5 shadow-xl col-span-2 text-white relative overflow-hidden">
            {/* Decorative background elements */}
            <div className="absolute top-0 left-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -ml-32 -mt-32 pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-32 -mb-32 pointer-events-none" />

            <div className="flex items-center gap-2 mb-6 relative z-10">
                <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2">
                    Good <span className="text-lg">😊</span>
                </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
                {/* Gauge Section */}
                <div className="flex flex-col items-center justify-center relative">
                    <div className="w-32 h-32 relative">
                        <svg className="w-full h-full transform -rotate-90">
                            <circle cx="64" cy="64" r="56" stroke="#1e293b" strokeWidth="12" fill="none" />
                            <circle cx="64" cy="64" r="56" stroke="#10b981" strokeWidth="12" fill="none" strokeDasharray="351.86" strokeDashoffset="100" strokeLinecap="round" className="drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-4xl font-bold text-white drop-shadow-md">{data.aqi}</span>
                            <span className="text-sm text-slate-400 font-medium tracking-wider">AQI</span>
                        </div>
                    </div>
                </div>

                {/* Stats Section */}
                <div className="space-y-4">
                    <div className="bg-white/5 border border-white/5 p-3 rounded-xl flex justify-between items-center hover:bg-white/10 transition-colors">
                        <span className="text-sm text-slate-400 font-medium">PM 2.5</span>
                        <span className="font-bold text-white">{data.pm2_5} <span className="text-xs font-normal text-slate-500">μg/m³</span></span>
                    </div>
                    <div className="bg-white/5 border border-white/5 p-3 rounded-xl flex justify-between items-center hover:bg-white/10 transition-colors">
                        <span className="text-sm text-slate-400 font-medium">PM 10</span>
                        <span className="font-bold text-white">{data.pm10} <span className="text-xs font-normal text-slate-500">μg/m³</span></span>
                    </div>
                    <div className="bg-white/5 border border-white/5 p-3 rounded-xl flex justify-between items-center hover:bg-white/10 transition-colors">
                        <span className="text-sm text-slate-400 font-medium">NO2</span>
                        <span className="font-bold text-white">{data.no2} <span className="text-xs font-normal text-slate-500">μg/m³</span></span>
                    </div>
                </div>

                {/* Graph Section */}
                <div className="h-full min-h-[150px] flex flex-col">
                    <h3 className="text-sm font-bold mb-4 text-slate-200">Air Quality Forecast</h3>
                    <div className="flex-1 min-h-0">
                        <AreaChart width={220} height={150} data={data.forecast}>
                            <defs>
                                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#34d399" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" strokeOpacity={0.5} />
                            <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                            <Area type="monotone" dataKey="value" stroke="#34d399" strokeWidth={3} fill="url(#colorValue)" className="drop-shadow-[0_0_8px_rgba(52,211,153,0.4)]" />
                        </AreaChart>
                    </div>
                </div>
            </div>
        </div>
    );
}
