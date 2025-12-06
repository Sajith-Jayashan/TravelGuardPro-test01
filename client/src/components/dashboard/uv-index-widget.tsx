import { Sun } from "lucide-react";
import { CountryData } from "@/types/api";

interface UVIndexWidgetProps {
    data?: CountryData['uvIndex'];
}

export function UVIndexWidget({ data }: UVIndexWidgetProps) {
    if (!data) return null;

    return (
        <div className="bg-[#0f2e2e] rounded-3xl p-6 text-white relative overflow-hidden h-[250px] flex flex-col justify-between">
            <div className="flex justify-between items-start z-10">
                <div className="flex items-center gap-2 text-yellow-400">
                    <Sun className="w-5 h-5" />
                    <span className="font-bold uppercase tracking-wider text-sm">UV Index</span>
                </div>
                <div className="bg-[#1a4d4d] px-2 py-1 rounded text-xs font-bold text-yellow-400">
                    DAILY MAX <br /> ↑ {data.max}
                </div>
            </div>

            <div className="flex gap-6 items-center z-10">
                <div>
                    <div className="text-6xl font-bold mb-1">{data.current}</div>
                    <div className="text-xl font-medium text-green-400">{data.level}</div>
                </div>
                <div className="bg-[#1a4d4d]/50 p-4 rounded-xl text-sm text-gray-300 max-w-[200px]">
                    <span className="inline-block w-4 h-4 rounded-full border border-gray-400 text-center leading-3 text-[10px] mr-2">i</span>
                    Minimize sun exposure. Seek shade and wear protective clothing.
                </div>
            </div>

            <div className="z-10">
                <div className="flex justify-between text-[10px] text-gray-400 uppercase font-bold mb-1">
                    <span>Low</span>
                    <span>Extreme</span>
                </div>
                <div className="h-2 bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 rounded-full relative">
                    <div
                        className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full border-2 border-[#0f2e2e]"
                        style={{ left: `${(data.current / 11) * 100}%` }}
                    />
                </div>
            </div>
        </div>
    );
}
