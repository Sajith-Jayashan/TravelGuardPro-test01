import { useState } from "react";
import AppHeader from "@/components/app-header";
import AppFooter from "@/components/app-footer";
import SearchSection from "@/components/search-section";
import CountryOverview from "@/components/country-overview";
import TravelSafetyCard from "@/components/travel-safety-card";
import WeatherCard from "@/components/weather-card";
import AdditionalInfo from "@/components/additional-info";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { CountryData, ApiError } from "@/types/api";

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchedCountry, setSearchedCountry] = useState<string | null>(null);

  const { 
    data: countryData, 
    isLoading, 
    error,
    refetch 
  } = useQuery<CountryData, ApiError>({
    queryKey: ["/api/search", searchedCountry],
    enabled: !!searchedCountry,
    queryFn: async () => {
      if (!searchedCountry) throw new Error("No country specified");
      const response = await apiRequest("POST", "/api/search", { country: searchedCountry });
      return await response.json();
    },
  });

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearchedCountry(searchQuery.trim());
  };

  const handleRetry = () => {
    refetch();
  };

  return (
    <div className="min-h-full bg-background">
      <AppHeader />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SearchSection 
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          onSearch={handleSearch}
          isLoading={isLoading}
        />

        {/* Loading State */}
        {isLoading && (
          <div className="bg-card rounded-lg border border-border p-8 shadow-sm mb-8">
            <div className="flex items-center justify-center space-x-3">
              <div className="loading-spinner"></div>
              <span className="text-muted-foreground">Fetching travel information...</span>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6 text-center mb-8">
            <i className="fas fa-exclamation-triangle text-destructive text-2xl mb-3"></i>
            <h3 className="text-lg font-semibold text-destructive mb-2">Unable to fetch travel information</h3>
            <p className="text-destructive/80 mb-4">
              {error.message || "We encountered an error while retrieving data. Please check the country name and try again."}
            </p>
            <button 
              className="bg-destructive text-destructive-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-destructive/90 transition-colors duration-200"
              onClick={handleRetry}
              data-testid="button-retry"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Results */}
        {countryData && !isLoading && !error && (
          <>
            <CountryOverview country={countryData.country} />
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <TravelSafetyCard safety={countryData.safety} />
              <WeatherCard weather={countryData.weather} />
            </div>

            <AdditionalInfo 
              emergencyContacts={countryData.emergencyContacts}
              timeZone={countryData.timeZone}
              countryName={countryData.country.name}
            />
          </>
        )}
      </main>

      <AppFooter />
    </div>
  );
}
