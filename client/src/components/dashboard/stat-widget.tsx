import { Area, AreaChart } from "recharts";

interface StatWidgetProps {
    title: string;
    value: string | number;
    unit: string;
    data: { value: number }[];
    color: string;
    icon: React.ReactNode;
    className?: string;
}

export function StatWidget({ title, value, unit, data, color, icon, className }: StatWidgetProps) {
    const gradientId = `gradient-${title.replace(/\s+/g, '-')}`;
    const isGradient = !!className?.includes("bg-gradient");

    return (
        <div className={`rounded-3xl p-4 shadow-sm flex flex-col justify-between h-[100px] transition-all duration-300 hover:shadow-md ${className || "bg-white border border-border"}`}>
            <div className="flex justify-between items-start mb-2">
                <div className={`flex items-center gap-2 min-w-0 ${isGradient ? "text-white/90" : "text-muted-foreground"}`}>
                    {icon}
                    <span className="text-sm font-medium truncate" title={title}>{title}</span>
                </div>
                <span className={`text-xs whitespace-nowrap ml-2 ${isGradient ? "text-white/70" : "text-muted-foreground"}`}>Today &gt;</span>
            </div>

            <div className="flex items-end justify-between">
                <div>
                    <div className={`text-2xl font-bold ${isGradient ? "text-white" : ""}`}>{value}</div>
                    <div className={`text-xs ${isGradient ? "text-white/80" : "text-muted-foreground"}`}>{unit}</div>
                </div>
                <div className="w-24 h-10">
                    <AreaChart width={96} height={40} data={data}>
                        <defs>
                            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={isGradient ? "#ffffff" : color} stopOpacity={0.5} />
                                <stop offset="95%" stopColor={isGradient ? "#ffffff" : color} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <Area
                            type="monotone"
                            dataKey="value"
                            stroke={isGradient ? "#ffffff" : color}
                            fill={`url(#${gradientId})`}
                            strokeWidth={2}
                        />
                    </AreaChart>
                </div>
            </div>
        </div>
    );
}
