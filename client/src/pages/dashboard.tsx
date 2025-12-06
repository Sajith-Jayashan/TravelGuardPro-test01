import { Sidebar } from "@/components/dashboard/sidebar";
import { WeatherCard } from "@/components/dashboard/weather-card";
import { MapWidget } from "@/components/dashboard/map-widget";
import { WindWidget } from "@/components/dashboard/wind-widget";
import { StatWidget } from "@/components/dashboard/stat-widget";
import { AirQualityWidget } from "@/components/dashboard/air-quality-widget";
import { UVIndexWidget } from "@/components/dashboard/uv-index-widget";
import { AIInsightsWidget } from "@/components/dashboard/ai-insights-widget";
import { Droplets, Gauge, Cloud, Shield, Heart, Phone, Users, Banknote, Clock, Calendar, Download } from "lucide-react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useRef } from "react";
import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { CountryData, ApiError } from "@/types/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserNav } from "@/components/dashboard/user-nav";
import { Notifications } from "@/components/dashboard/notifications";

// Helper to generate mock trend data
function generateMockData(baseValue: number) {
  return Array.from({ length: 7 }, (_, i) => ({
    value: Math.max(0, baseValue + (Math.random() * 20 - 10))
  }));
}

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchedCountry, setSearchedCountry] = useState<string | null>("Sri Lanka"); // Default to Sri Lanka
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const dashboardRef = useRef<HTMLDivElement>(null);

  const queryClient = useQueryClient();

  const {
    data: countryData,
    isLoading,
    error,
    refetch
  } = useQuery<CountryData, ApiError>({
    queryKey: ["/api/search", searchedCountry, selectedDate],
    enabled: !!searchedCountry,
    queryFn: async () => {
      if (!searchedCountry) throw new Error("No country specified");
      const response = await apiRequest("POST", "/api/search", {
        country: searchedCountry,
        date: selectedDate?.toISOString()
      });
      return await response.json();
    },
  });

  useEffect(() => {
    if (countryData && !selectedDate) {
      queryClient.invalidateQueries({ queryKey: ["/api/records"] });
    }
  }, [countryData, selectedDate, queryClient]);

  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    setSearchedCountry(searchQuery.trim());
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleDownloadPDF = async () => {
    if (!dashboardRef.current || !searchedCountry || !countryData) return;

    try {
      const canvas = await html2canvas(dashboardRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#0f172a'
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [canvas.width, canvas.height]
      });

      // Page 1: Dashboard Snapshot
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);

      // Page 2: Detailed Travel Analysis
      pdf.addPage();
      pdf.setFillColor(15, 23, 42); // Dark background
      pdf.rect(0, 0, canvas.width, canvas.height, 'F');
      pdf.setTextColor(255, 255, 255);

      // Calculate Score & Verdict
      const { weather, safety, airQuality, uvIndex, emergencyContacts } = countryData;
      let score = 100;
      if (weather.temperature > 35 || weather.temperature < 5) score -= 15;
      if (weather.humidity > 80) score -= 5;
      if (safety.level.toLowerCase().includes("exercise caution")) score -= 20;
      if (safety.level.toLowerCase().includes("do not travel")) score -= 50;
      if (airQuality.aqi > 100) score -= 15;
      else if (airQuality.aqi > 50) score -= 5;

      let recommendation = "";
      if (score >= 80) recommendation = "Highly Recommended";
      else if (score >= 60) recommendation = "Good with Precautions";
      else recommendation = "Reconsider Travel";

      // Layout Constants
      const margin = 60;
      let yPos = 80;
      const col2X = canvas.width / 2 + 40;
      const lineHeight = 25;

      // Title
      pdf.setFontSize(42);
      pdf.setFont("helvetica", "bold");
      pdf.text(`Travel Analysis: ${searchedCountry}`, margin, yPos);
      yPos += 60;

      // Verdict & Score Section
      pdf.setFontSize(24);
      pdf.setTextColor(score >= 80 ? 52 : score >= 60 ? 255 : 239, score >= 80 ? 211 : score >= 60 ? 193 : 68, score >= 80 ? 153 : score >= 60 ? 7 : 68);
      pdf.text(`Verdict: ${recommendation}`, margin, yPos);

      pdf.setTextColor(255, 255, 255);
      pdf.text(`Travel Score: ${score}/100`, col2X, yPos);
      yPos += 60;

      // Draw a separator line
      pdf.setDrawColor(51, 65, 85); // Slate-700
      pdf.setLineWidth(2);
      pdf.line(margin, yPos - 30, canvas.width - margin, yPos - 30);

      // Column 1 Content
      let col1Y = yPos;

      // Section 1: Weather Outlook
      pdf.setFontSize(20);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(147, 197, 253); // Blue-300
      pdf.text("Weather Outlook", margin, col1Y);
      col1Y += 30;

      pdf.setFontSize(16);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(226, 232, 240); // Slate-200
      pdf.text(`• Temperature: ${weather.temperature}°C (${weather.description})`, margin + 10, col1Y);
      col1Y += lineHeight;
      pdf.text(`• Humidity: ${weather.humidity}% | Wind: ${weather.windSpeed} km/h`, margin + 10, col1Y);
      col1Y += lineHeight;
      pdf.text(`• Advisory: ${weather.temperature > 30 ? "Stay hydrated and avoid midday sun." : weather.temperature < 10 ? "Dress warmly in layers." : "Conditions are pleasant for outdoor activities."}`, margin + 10, col1Y);
      col1Y += 50;

      // Section 2: Safety & Security
      pdf.setFontSize(20);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(252, 165, 165); // Red-300
      pdf.text("Safety Assessment", margin, col1Y);
      col1Y += 30;

      pdf.setFontSize(16);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(226, 232, 240);
      pdf.text(`• Level: ${safety.level}`, margin + 10, col1Y);
      col1Y += lineHeight;
      const advisoryLines = pdf.splitTextToSize(`• Advisory: ${safety.advisory}`, canvas.width / 2 - 80);
      pdf.text(advisoryLines, margin + 10, col1Y);

      // Column 2 Content
      let col2Y = yPos;

      // Section 3: Health & Environment
      pdf.setFontSize(20);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(134, 239, 172); // Green-300
      pdf.text("Health & Environment", col2X, col2Y);
      col2Y += 30;

      pdf.setFontSize(16);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(226, 232, 240);
      pdf.text(`• Air Quality (AQI): ${airQuality.aqi} - ${airQuality.aqi <= 50 ? "Good" : airQuality.aqi <= 100 ? "Moderate" : "Unhealthy"}`, col2X + 10, col2Y);
      col2Y += lineHeight;
      pdf.text(`• UV Index: ${uvIndex.current} (${uvIndex.current > 5 ? "High" : "Low/Moderate"})`, col2X + 10, col2Y);
      col2Y += lineHeight;
      pdf.text(`• Health Tip: ${airQuality.aqi > 100 ? "Wear a mask outdoors." : "Great air quality for hiking."}`, col2X + 10, col2Y);
      col2Y += 50;

      // Section 4: Emergency Contacts
      pdf.setFontSize(20);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(253, 186, 116); // Orange-300
      pdf.text("Emergency Contacts", col2X, col2Y);
      col2Y += 30;

      pdf.setFontSize(16);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(226, 232, 240);
      pdf.text(`• Police: ${emergencyContacts.police}`, col2X + 10, col2Y);
      col2Y += lineHeight;
      pdf.text(`• Medical: ${emergencyContacts.medical}`, col2X + 10, col2Y);
      col2Y += lineHeight;
      pdf.text(`• Tourist Police: ${emergencyContacts.tourist}`, col2X + 10, col2Y);

      // Footer
      pdf.setFontSize(12);
      pdf.setTextColor(100, 116, 139); // Slate-500
      pdf.text("Generated by TravelGuard Pro AI", margin, canvas.height - 40);

      pdf.save(`TravelGuard_Report_${searchedCountry}.pdf`);
    } catch (error) {
      console.error("PDF generation failed:", error);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar date={selectedDate} onDateSelect={setSelectedDate} />

      <main className="flex-1 ml-64 p-8" ref={dashboardRef}>
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <button className="lg:hidden p-2">
              <span className="sr-only">Open sidebar</span>
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <h2 className="text-2xl font-bold">Dashboard</h2>
          </div>

          <div className="flex items-center gap-4 flex-1 max-w-xl mx-8">
            <Input
              placeholder="Search country..."
              className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>

          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={handleDownloadPDF}
              title="Download PDF Report"
              className="rounded-full"
            >
              <Download className="h-4 w-4" />
            </Button>
            <Button
              className="bg-[#1a4d4d] hover:bg-[#143b3b] text-white rounded-full px-6"
              onClick={handleSearch}
              disabled={isLoading}
            >
              {isLoading ? "Locating..." : "Locate"}
            </Button>
            <ThemeToggle />
            <Notifications />
            <UserNav />
          </div>
        </div>

        {/* Error State */}
        {
          error && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 mb-6 text-destructive">
              <p>{error.message || "Failed to fetch data"}</p>
            </div>
          )
        }

        {/* Dashboard Content */}
        {
          countryData && !isLoading && (
            <div className="flex flex-col gap-6">
              {/* Country Header */}
              <div className="flex items-center gap-6 bg-card/50 p-6 rounded-2xl border border-border/50 backdrop-blur-sm">
                <img
                  src={countryData.country.flag}
                  alt={`${countryData.country.name} flag`}
                  className="w-24 h-auto rounded-lg shadow-sm object-cover"
                />
                <div className="flex-1">
                  <h1 className="text-4xl font-bold tracking-tight mb-2">{countryData.country.name}</h1>
                  <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2 bg-background/50 px-3 py-1.5 rounded-full border border-border/50">
                      <span className="font-medium text-foreground">Capital:</span> {countryData.country.capital}
                    </div>
                    <div className="flex items-center gap-2 bg-background/50 px-3 py-1.5 rounded-full border border-border/50">
                      <Users className="w-4 h-4 text-blue-500" />
                      <span>{countryData.country.population.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-2 bg-background/50 px-3 py-1.5 rounded-full border border-border/50">
                      <Banknote className="w-4 h-4 text-green-500" />
                      <span>{countryData.country.currency}</span>
                    </div>
                    <div className="flex items-center gap-2 bg-background/50 px-3 py-1.5 rounded-full border border-border/50">
                      <Clock className="w-4 h-4 text-orange-500" />
                      <span>{countryData.timeZone.currentTime}</span>
                    </div>
                    <div className="flex items-center gap-2 bg-background/50 px-3 py-1.5 rounded-full border border-border/50">
                      <Calendar className="w-4 h-4 text-purple-500" />
                      <span>{countryData.timeZone.date}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex-1 space-y-6">
                {/* Top Section */}
                <div className="grid grid-cols-12 gap-6">
                  <div className="col-span-12 md:col-span-4">
                    <WeatherCard
                      weather={countryData.weather}
                      location={countryData.country.name}
                      date={selectedDate}
                    />
                  </div>
                  <div className="col-span-12 md:col-span-3">
                    <MapWidget
                      lat={countryData.country.coordinates?.lat}
                      lng={countryData.country.coordinates?.lng}
                      locationName={countryData.country.name}
                    />
                  </div>
                  <div className="col-span-12 md:col-span-3">
                    <WindWidget
                      speed={countryData.weather.windSpeed}
                      direction={countryData.weather.windDirection}
                    />
                  </div>
                  <div className="col-span-12 md:col-span-2 flex flex-col gap-4">
                    <StatWidget
                      title="Humidity"
                      value={countryData.weather.humidity}
                      unit="Percent"
                      data={generateMockData(countryData.weather.humidity)}
                      color="#3b82f6"
                      icon={<Droplets className="w-4 h-4 text-white" />}
                      className="bg-gradient-to-br from-blue-500 to-cyan-400 text-white border-none"
                    />
                    <StatWidget
                      title="Air Pressure"
                      value={countryData.weather.pressure}
                      unit="hPa"
                      data={generateMockData(1012)}
                      color="#10b981"
                      icon={<Gauge className="w-4 h-4 text-white" />}
                      className="bg-gradient-to-br from-emerald-500 to-green-400 text-white border-none"
                    />
                    <StatWidget
                      title="Cloudiness"
                      value={countryData.weather.cloudiness}
                      unit="Percent"
                      data={generateMockData(countryData.weather.cloudiness)}
                      color="#f59e0b"
                      icon={<Cloud className="w-4 h-4 text-white" />}
                      className="bg-gradient-to-br from-amber-500 to-orange-400 text-white border-none"
                    />
                  </div>
                </div>

                {/* Middle Section */}
                <div className="grid grid-cols-12 gap-6">
                  <div className="col-span-12 md:col-span-8 space-y-6">
                    <AirQualityWidget data={countryData.airQuality} />
                    <div className="grid grid-cols-2 gap-6">
                      <UVIndexWidget data={countryData.uvIndex} />
                      <div className="bg-[#1e293b] rounded-3xl h-auto min-h-[250px] p-6 text-white flex flex-col justify-between">
                        <div>
                          <h3 className="font-bold mb-2">Safety Advisory</h3>
                          <div className="text-sm text-slate-300">
                            <p className="font-semibold text-yellow-400 mb-1">{countryData.safety.level}</p>
                            <p className="line-clamp-3">{countryData.safety.advisory}</p>
                          </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-slate-700">
                          <h4 className="text-xs font-semibold text-slate-400 uppercase mb-2">Emergency Contacts</h4>
                          <div className="grid grid-cols-3 gap-2 text-center">
                            <div className="bg-slate-800/50 p-2 rounded-lg flex flex-col items-center justify-center gap-1">
                              <Shield className="w-4 h-4 text-slate-400" />
                              <span className="text-[10px] text-slate-400 uppercase tracking-wider">Police</span>
                              <p className="font-bold text-red-400 text-sm">{countryData.emergencyContacts.police}</p>
                            </div>
                            <div className="bg-slate-800/50 p-2 rounded-lg flex flex-col items-center justify-center gap-1">
                              <Heart className="w-4 h-4 text-slate-400" />
                              <span className="text-[10px] text-slate-400 uppercase tracking-wider">Medical</span>
                              <p className="font-bold text-green-400 text-sm">{countryData.emergencyContacts.medical}</p>
                            </div>
                            <div className="bg-slate-800/50 p-2 rounded-lg flex flex-col items-center justify-center gap-1">
                              <Phone className="w-4 h-4 text-slate-400" />
                              <span className="text-[10px] text-slate-400 uppercase tracking-wider">Tourist</span>
                              <p className="font-bold text-blue-400 text-sm">{countryData.emergencyContacts.tourist}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-span-12 md:col-span-4">
                    <AIInsightsWidget data={countryData} />
                  </div>
                </div>
              </div>
            </div>
          )
        }
      </main >
    </div >
  );
}
