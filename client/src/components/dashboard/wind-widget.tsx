import { ArrowUp } from "lucide-react";

interface WindWidgetProps {
    speed?: number; // in m/s
    direction?: number; // in degrees
}

export function WindWidget({ speed = 0, direction = 0 }: WindWidgetProps) {
    // Convert m/s to km/h (1 m/s = 3.6 km/h)
    const speedInKmph = (speed * 3.6).toFixed(1);

    const getCardinalDirection = (deg: number) => {
        const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
        return directions[Math.round(deg / 45) % 8];
    };

    return (
        <div className="rounded-3xl bg-[#1e293b] text-white p-6 h-[250px] flex flex-col items-center justify-between relative overflow-hidden">
            <div className="w-full text-left z-10">
                <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider">Current Wind</h3>
            </div>

            {/* Compass Gauge */}
            <div className="relative w-40 h-40 flex items-center justify-center -mt-2">
                {/* Ticks */}
                {Array.from({ length: 72 }).map((_, i) => {
                    const isMajor = i % 9 === 0; // Every 45 degrees
                    const isCardinal = i % 18 === 0; // N, E, S, W
                    return (
                        <div
                            key={i}
                            className={`absolute origin-bottom left-1/2 -translate-x-1/2 bottom-1/2 h-20 ${isCardinal ? 'w-1' : 'w-0.5'
                                }`}
                            style={{ transform: `rotate(${i * 5}deg)` }}
                        >
                            <div
                                className={`w-full ${isCardinal ? 'h-3 bg-slate-400' : isMajor ? 'h-2 bg-slate-600' : 'h-1 bg-slate-700'
                                    }`}
                            />
                        </div>
                    );
                })}

                {/* Cardinal Labels */}
                <div className="absolute top-1 font-bold text-yellow-400 text-xs">N</div>
                <div className="absolute right-1 font-bold text-slate-500 text-[10px]">E</div>
                <div className="absolute bottom-1 font-bold text-slate-500 text-[10px]">S</div>
                <div className="absolute left-1 font-bold text-slate-500 text-[10px]">W</div>

                {/* Needle Indicator on the Ring */}
                <div
                    className="absolute inset-0"
                    style={{ transform: `rotate(${direction}deg)` }}
                >
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-3 bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
                </div>

                {/* Center Content */}
                <div className="flex flex-col items-center justify-center z-10">
                    <div className="text-[10px] font-medium text-slate-400 mb-0.5">
                        {Math.round(direction)}° {getCardinalDirection(direction)}
                    </div>
                    <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-light tracking-tighter">{speedInKmph}</span>
                        <span className="text-xs text-slate-400 font-medium">km/h</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
