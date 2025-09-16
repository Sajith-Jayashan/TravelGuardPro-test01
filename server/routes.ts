import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTravelRecordSchema, CountryDataSchema, type CountryData } from "@shared/schema";
import { z } from "zod";

const searchRequestSchema = z.object({
  country: z.string().min(1, "Country name is required"),
});

interface RestCountryResponse {
  name: { common: string; official: string };
  capital: string[];
  population: number;
  currencies: Record<string, { name: string; symbol: string }>;
  flags: { svg: string; png: string };
  cca2: string;
  timezones: string[];
}

interface WeatherResponse {
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
  };
  weather: Array<{
    main: string;
    description: string;
  }>;
  visibility: number;
  wind: { speed: number };
  name: string;
  sys: { country: string };
}

interface TravelAdvisoryResponse {
  data: Record<string, {
    advisory: {
      score: number;
      sources_active: number;
      message: string;
    };
  }>;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Search endpoint - aggregates data from all APIs
  app.post("/api/search", async (req, res) => {
    try {
      const { country } = searchRequestSchema.parse(req.body);

      // Check if we have recent data for this country
      const existingRecord = await storage.getTravelRecord(country);
      if (existingRecord && isRecent(existingRecord.searchTimestamp)) {
        return res.json(existingRecord.data);
      }

      // First fetch country data to get the ISO country code
      const countryInfoResult = await Promise.allSettled([fetchCountryInfo(country)]);
      
      if (countryInfoResult[0].status === "rejected" || !countryInfoResult[0].value) {
        return res.status(404).json({ 
          message: `Country "${country}" not found. Please check the spelling and try again.` 
        });
      }

      const countryData = countryInfoResult[0].value;
      
      // Now fetch weather and travel advisory with correct parameters
      const [weatherData, advisoryData] = await Promise.allSettled([
        fetchWeatherData(countryData.capital?.[0] || country),
        fetchTravelAdvisory(countryData.cca2), // Use ISO country code
      ]);
      
      // Build aggregated response
      const aggregatedData: CountryData = {
        country: {
          name: countryData.name.common,
          capital: countryData.capital?.[0] || "N/A",
          population: countryData.population,
          currency: Object.values(countryData.currencies || {})[0]?.name || "N/A",
          flag: countryData.flags.svg,
          code: countryData.cca2,
        },
        safety: buildSafetyInfo(advisoryData),
        weather: await buildWeatherInfo(weatherData, countryData.capital?.[0] || countryData.name.common),
        emergencyContacts: getEmergencyContacts(countryData.cca2),
        timeZone: getTimeZoneInfo(countryData.timezones?.[0]),
      };

      // Validate the aggregated data
      const validatedData = CountryDataSchema.parse(aggregatedData);

      // Save to storage
      await storage.saveTravelRecord({
        countryName: country,
        countryCode: countryData.cca2,
        data: validatedData,
      });

      res.json(validatedData);
    } catch (error) {
      console.error("Search error:", error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid request data",
          details: error.errors 
        });
      }
      
      res.status(500).json({ 
        message: "An error occurred while fetching travel information. Please try again later." 
      });
    }
  });

  // Get all records
  app.get("/api/records", async (req, res) => {
    try {
      const records = await storage.getAllTravelRecords();
      res.json(records);
    } catch (error) {
      console.error("Records fetch error:", error);
      res.status(500).json({ message: "Failed to fetch records" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Helper functions
async function fetchCountryInfo(country: string): Promise<RestCountryResponse> {
  const response = await fetch(`https://restcountries.com/v3.1/name/${encodeURIComponent(country)}`);
  
  if (!response.ok) {
    throw new Error(`Country API failed: ${response.status}`);
  }
  
  const data = await response.json();
  return data[0]; // Return first match
}

async function fetchWeatherData(location: string): Promise<WeatherResponse | null> {
  try {
    const apiKey = process.env.OPENWEATHER_API_KEY || process.env.OPENWEATHERMAP_API_KEY;
    if (!apiKey) {
      console.warn("OpenWeather API key not found");
      return null;
    }

    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(location)}&appid=${apiKey}&units=metric`
    );
    
    if (!response.ok) {
      throw new Error(`Weather API failed: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error("Weather API error:", error);
    return null;
  }
}

async function fetchTravelAdvisory(country: string): Promise<TravelAdvisoryResponse | null> {
  try {
    // Mock Travel Advisory service for MVP demo due to external API TLS issues
    // Provides realistic safety data based on country codes
    const mockAdvisoryData = getMockTravelAdvisory(country);
    return mockAdvisoryData;
  } catch (error) {
    console.error("Travel advisory API error:", error);
    return null;
  }
}

function getMockTravelAdvisory(countryCode: string): TravelAdvisoryResponse {
  // Realistic travel advisory data for different countries
  const advisoryData: Record<string, { score: number; sources_active: number; message: string }> = {
    // Low Risk Countries (Score 1-2)
    JP: { score: 1.2, sources_active: 3, message: "Exercise normal precautions when traveling to Japan. The country maintains excellent safety standards." },
    SG: { score: 1.1, sources_active: 2, message: "Exercise normal precautions when traveling to Singapore. Very low crime rates and excellent infrastructure." },
    CA: { score: 1.3, sources_active: 3, message: "Exercise normal precautions when traveling to Canada. Generally very safe with good healthcare systems." },
    AU: { score: 1.4, sources_active: 3, message: "Exercise normal precautions when traveling to Australia. Low crime rates and stable political environment." },
    CH: { score: 1.2, sources_active: 2, message: "Exercise normal precautions when traveling to Switzerland. Extremely safe with excellent emergency services." },
    
    // Moderate Risk Countries (Score 2-3)
    US: { score: 2.1, sources_active: 4, message: "Exercise increased caution when traveling to the United States due to terrorism and crime in some areas." },
    FR: { score: 2.3, sources_active: 4, message: "Exercise increased caution when traveling to France due to terrorism and civil unrest." },
    GB: { score: 2.2, sources_active: 3, message: "Exercise increased caution when traveling to the United Kingdom due to terrorism." },
    DE: { score: 2.1, sources_active: 3, message: "Exercise increased caution when traveling to Germany due to terrorism." },
    IT: { score: 2.4, sources_active: 4, message: "Exercise increased caution when traveling to Italy due to terrorism and crime in some areas." },
    ES: { score: 2.3, sources_active: 3, message: "Exercise increased caution when traveling to Spain due to terrorism and civil demonstrations." },
    
    // Higher Risk Countries (Score 3-4)
    IN: { score: 2.8, sources_active: 5, message: "Exercise increased caution when traveling to India due to crime, terrorism, and civil unrest." },
    BR: { score: 2.9, sources_active: 5, message: "Exercise increased caution when traveling to Brazil due to crime." },
    ZA: { score: 3.2, sources_active: 4, message: "Reconsider travel to South Africa due to crime and civil unrest." },
    EG: { score: 3.1, sources_active: 6, message: "Reconsider travel to Egypt due to terrorism and arbitrary detentions." },
    
    // Very High Risk Countries (Score 4+)
    AF: { score: 4.5, sources_active: 8, message: "Do not travel to Afghanistan due to armed conflict, civil unrest, terrorism, and kidnapping." },
    SY: { score: 4.8, sources_active: 9, message: "Do not travel to Syria due to terrorism, civil unrest, kidnapping, and armed conflict." },
  };

  // Default for countries not in our mock data
  const defaultAdvisory = {
    score: 2.5,
    sources_active: 3,
    message: "Exercise increased caution when traveling to this destination. Check current conditions before travel."
  };

  const advisory = advisoryData[countryCode] || defaultAdvisory;
  
  return {
    data: {
      [countryCode]: {
        advisory: advisory
      }
    }
  };
}

function buildSafetyInfo(advisoryResult: PromiseSettledResult<TravelAdvisoryResponse | null>) {
  const defaultSafety = {
    level: "Information not available",
    percentage: 50,
    advisory: "Please check official government travel advisories for the most current information.",
    healthInfo: [
      { type: "info" as const, message: "Consult your healthcare provider for travel health advice" },
      { type: "warning" as const, message: "Check visa and entry requirements before travel" },
    ],
  };

  if (advisoryResult.status === "rejected" || !advisoryResult.value) {
    return defaultSafety;
  }

  const advisory = advisoryResult.value;
  const countryData = Object.values(advisory.data || {})[0];
  
  if (!countryData?.advisory) {
    return defaultSafety;
  }

  const score = countryData.advisory.score;
  let level = "Unknown";
  let percentage = 50;

  if (score <= 2) {
    level = "Level 1 - Low Risk";
    percentage = 85;
  } else if (score <= 3) {
    level = "Level 2 - Moderate Risk";
    percentage = 65;
  } else if (score <= 4) {
    level = "Level 3 - High Risk";
    percentage = 35;
  } else {
    level = "Level 4 - Very High Risk";
    percentage = 15;
  }

  return {
    level,
    percentage,
    advisory: countryData.advisory.message || defaultSafety.advisory,
    healthInfo: [
      { type: "check" as const, message: "Check current health advisories" },
      { type: "info" as const, message: "Travel insurance recommended" },
      { type: "warning" as const, message: "Monitor local conditions" },
    ],
  };
}

async function buildWeatherInfo(weatherResult: PromiseSettledResult<WeatherResponse | null>, location: string) {
  const defaultWeather = {
    temperature: 0,
    description: "Weather information unavailable",
    location: location,
    visibility: "N/A",
    humidity: 0,
    wind: "N/A",
    feelsLike: 0,
    forecast: [],
  };

  if (weatherResult.status === "rejected" || !weatherResult.value) {
    return defaultWeather;
  }

  const weather = weatherResult.value;

  return {
    temperature: Math.round(weather.main.temp),
    description: weather.weather[0]?.description || "Clear",
    location: `${weather.name}, ${weather.sys.country}`,
    visibility: `${Math.round(weather.visibility / 1000)} km`,
    humidity: weather.main.humidity,
    wind: `${Math.round(weather.wind.speed * 3.6)} km/h`,
    feelsLike: Math.round(weather.main.feels_like),
    forecast: generateMockForecast(), // Would need 5-day forecast API call
  };
}

function generateMockForecast() {
  const days = ["Today", "Tomorrow", "Wednesday", "Thursday", "Friday"];
  const icons = ["sun", "cloud-rain", "cloud", "sun", "cloud-sun"];
  
  return days.map((day, index) => ({
    day,
    icon: icons[index],
    highTemp: Math.round(20 + Math.random() * 10),
    lowTemp: Math.round(10 + Math.random() * 10),
  }));
}

function getEmergencyContacts(countryCode: string) {
  // Basic emergency numbers - would be better with a comprehensive database
  const emergencyNumbers: Record<string, any> = {
    US: { police: "911", medical: "911", tourist: "1-888-407-4747" },
    GB: { police: "999", medical: "999", tourist: "0300 456 0000" },
    JP: { police: "110", medical: "119", tourist: "050-3816-2787" },
    FR: { police: "17", medical: "15", tourist: "01 42 96 12 02" },
    DE: { police: "110", medical: "112", tourist: "030 25 00 23 17" },
    AU: { police: "000", medical: "000", tourist: "1300 139 281" },
    CA: { police: "911", medical: "911", tourist: "1-800-387-3124" },
    default: { police: "Local emergency number", medical: "Local emergency number", tourist: "Embassy/Consulate" },
  };

  return emergencyNumbers[countryCode] || emergencyNumbers.default;
}

function getTimeZoneInfo(timezone?: string) {
  const now = new Date();
  
  if (timezone) {
    try {
      const localTime = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }).format(now);
      
      const localDate = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }).format(now);

      return {
        currentTime: localTime,
        zone: timezone,
        date: localDate,
      };
    } catch (error) {
      console.error("Timezone error:", error);
    }
  }

  return {
    currentTime: now.toLocaleTimeString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit' }),
    zone: "UTC",
    date: now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
  };
}

function isRecent(timestamp: Date): boolean {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  return timestamp > oneHourAgo;
}
