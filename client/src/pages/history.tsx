import { Sidebar } from "@/components/dashboard/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, MapPin, CloudSun, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { TravelRecord, CountryData } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// Helper type to ensure data is typed correctly
type HistoryRecord = Omit<TravelRecord, "data"> & { data: CountryData };

export default function History() {
    const queryClient = useQueryClient();
    const { toast } = useToast();

    const { data: historyData, isLoading } = useQuery<HistoryRecord[]>({
        queryKey: ["/api/records"],
    });

    const clearHistoryMutation = useMutation({
        mutationFn: async () => {
            await apiRequest("DELETE", "/api/records");
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/records"] });
            toast({
                title: "History Cleared",
                description: "Your travel search history has been cleared.",
            });
        },
        onError: () => {
            toast({
                title: "Error",
                description: "Failed to clear history. Please try again.",
                variant: "destructive",
            });
        },
    });

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { y: 20, opacity: 0 },
        show: { y: 0, opacity: 1 }
    };

    return (
        <div className="min-h-screen bg-background flex">
            <Sidebar />

            <main
                className="flex-1 ml-64 p-8 bg-cover bg-center bg-fixed relative"
                style={{
                    backgroundImage: "url('/history-bg.png')",
                }}
            >
                {/* Overlay for better readability */}
                <div className="absolute inset-0 bg-background/80 backdrop-blur-[2px] z-0" />

                <div className="relative z-10">
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Travel History</h2>
                        {historyData && historyData.length > 0 && (
                            <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => clearHistoryMutation.mutate()}
                                disabled={clearHistoryMutation.isPending}
                                className="flex items-center gap-2"
                            >
                                <Trash2 className="w-4 h-4" />
                                {clearHistoryMutation.isPending ? "Clearing..." : "Clear History"}
                            </Button>
                        )}
                    </div>

                    {isLoading ? (
                        <div className="text-center py-10">Loading history...</div>
                    ) : !historyData || historyData.length === 0 ? (
                        <div className="text-center py-10 text-muted-foreground">
                            No travel history found. Start searching on the dashboard!
                        </div>
                    ) : (
                        <motion.div
                            variants={container}
                            initial="hidden"
                            animate="show"
                            className="grid gap-6"
                        >
                            {historyData.map((record) => (
                                <motion.div key={record.id} variants={item}>
                                    <Card className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-md border-white/20 shadow-lg hover:shadow-xl transition-all duration-300">
                                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                                            <div className="flex items-center gap-2">
                                                <MapPin className="w-5 h-5 text-primary" />
                                                <CardTitle className="text-xl font-bold">{record.countryName}</CardTitle>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <Calendar className="w-4 h-4" />
                                                <span>{new Date(record.searchTimestamp).toLocaleDateString()}</span>
                                            </div>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                <div className="flex items-center gap-3 p-3 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 text-white shadow-md">
                                                    <CloudSun className="w-8 h-8 text-white" />
                                                    <div>
                                                        <p className="text-sm font-medium opacity-90">Weather</p>
                                                        <p className="text-2xl font-bold">{record.data.weather.temperature}°C</p>
                                                        <p className="text-xs opacity-90">{record.data.weather.description}</p>
                                                    </div>
                                                </div>
                                                <div className={`p-3 rounded-lg text-white shadow-md bg-gradient-to-br ${record.data.safety.level.includes("Low") ? "from-green-500 to-emerald-400" : "from-orange-500 to-red-500"}`}>
                                                    <p className="text-sm font-medium mb-1 opacity-90">Safety Level</p>
                                                    <div className="flex items-center gap-2">
                                                        <div className="h-2 w-2 rounded-full bg-white" />
                                                        <p className="font-semibold">{record.data.safety.level}</p>
                                                    </div>
                                                </div>
                                                <div className="p-3 rounded-lg bg-gradient-to-br from-violet-500 to-purple-500 text-white shadow-md">
                                                    <p className="text-sm font-medium mb-1 opacity-90">Air Quality</p>
                                                    <p className="font-semibold">AQI {record.data.airQuality.aqi}</p>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            ))}
                        </motion.div>
                    )}
                </div>
            </main>
        </div>
    );
}
