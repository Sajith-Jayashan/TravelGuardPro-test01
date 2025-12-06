import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTravelRecordSchema, CountryDataSchema, type CountryData } from "@shared/schema";
import { z } from "zod";
import * as dotenv from 'dotenv';
dotenv.config();

const searchRequestSchema = z.object({
  country: z.string().min(1, "Country name is required"),
  date: z.string().optional(),
});

interface RestCountryResponse {
  name: { common: string; official: string };
  capital: string[];
  population: number;
  currencies: Record<string, { name: string; symbol: string }>;
  flags: { svg: string; png: string };
  cca2: string;
  timezones: string[];
  latlng: number[];
}

interface WeatherResponse {
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
    pressure: number;
  };
  weather: Array<{
    main: string;
    description: string;
  }>;
  visibility: number;
  wind: { speed: number; deg: number };
  clouds: { all: number };
  name: string;
  sys: { country: string };
  coord: { lat: number; lon: number };
  timezone?: number; // Shift in seconds from UTC
}

// ... (existing code)

function getTimeZoneInfo(timezone?: string | number) {
  const now = new Date();

  // Default to UTC if no timezone provided
  if (timezone === undefined || timezone === null) {
    return {
      currentTime: now.toLocaleTimeString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }),
      zone: "UTC",
      date: now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }),
    };
  }

  try {
    // Handle numeric offset (seconds from UTC)
    if (typeof timezone === 'number') {
      const offsetMs = timezone * 1000;
      const targetTime = new Date(now.getTime() + offsetMs);

      const localTime = new Intl.DateTimeFormat('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        timeZone: 'UTC'
      }).format(targetTime);

      const localDate = new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC'
      }).format(targetTime);

      // Format timezone string for display (e.g., UTC+05:30)
      const sign = timezone >= 0 ? '+' : '-';
      const absOffset = Math.abs(timezone);
      const hours = Math.floor(absOffset / 3600);
      const minutes = Math.floor((absOffset % 3600) / 60);
      const zoneStr = `UTC${sign}${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;

      return {
        currentTime: localTime,
        zone: zoneStr,
        date: localDate,
      };
    }

    // Handle UTC offsets manually (e.g., UTC+05:30)
    if (typeof timezone === 'string' && timezone.startsWith("UTC")) {
      const offsetMatch = timezone.match(/UTC([+-])(\d{2}):(\d{2})/);
      if (offsetMatch) {
        const sign = offsetMatch[1] === '+' ? 1 : -1;
        const hours = parseInt(offsetMatch[2], 10);
        const minutes = parseInt(offsetMatch[3], 10);

        // Calculate total offset in milliseconds
        const offsetMs = sign * (hours * 60 * 60 * 1000 + minutes * 60 * 1000);

        const targetTime = new Date(now.getTime() + offsetMs);

        const localTime = new Intl.DateTimeFormat('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
          timeZone: 'UTC'
        }).format(targetTime);

        const localDate = new Intl.DateTimeFormat('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          timeZone: 'UTC'
        }).format(targetTime);

        return {
          currentTime: localTime,
          zone: timezone,
          date: localDate,
        };
      }
    }

    // Try standard IANA timezone support
    if (typeof timezone === 'string') {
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
    }

    throw new Error("Invalid timezone format");

  } catch (error) {
    console.error("Timezone error:", error);
    // Fallback
    return {
      currentTime: now.toLocaleTimeString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }),
      zone: "UTC",
      date: now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }),
    };
  }
}

interface AirQualityResponse {
  list: Array<{
    main: { aqi: number };
    components: {
      co: number;
      no: number;
      no2: number;
      o3: number;
      so2: number;
      pm2_5: number;
      pm10: number;
      nh3: number;
    };
    dt: number;
  }>;
}

interface UVIndexResponse {
  daily: {
    uv_index_max: number[];
  };
  hourly: {
    uv_index: number[];
  };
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

import { apiKeyAuth } from "./auth";

import passport from "passport";
import { hashPassword } from "./auth";
import { insertUserSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth Routes
  app.post("/api/register", async (req, res, next) => {
    try {
      const result = insertUserSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid input", errors: result.error.errors });
      }

      const existingUser = await storage.getUserByUsername(result.data.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const hashedPassword = await hashPassword(result.data.password);
      const user = await storage.createUser({
        ...result.data,
        password: hashedPassword,
      });

      req.login(user, (err) => {
        if (err) return next(err);
        res.status(201).json({ message: "Registration successful", user: { id: user.id, username: user.username, displayName: user.displayName } });
      });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/login", passport.authenticate("local"), (req, res) => {
    const user = req.user as any;
    res.json({ message: "Login successful", user: { id: user.id, username: user.username, displayName: user.displayName } });
  });

  app.post("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/user", (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    res.json({ user: req.user });
  });

  // Debug Route to view In-Memory DB
  app.get("/api/admin/db", async (req, res) => {
    const data = await storage.getDatabaseDump();
    res.json(data);
  });
  // Protect API routes with API Key
  app.get("/api/records", apiKeyAuth, async (req, res) => {
    try {
      if (!req.user) return res.status(401).json({ message: "User not authenticated" });
      const records = await storage.getAllTravelRecords((req.user as any).id);
      res.json(records);
    } catch (error) {
      console.error("Error fetching all records:", error);
      res.status(500).json({ message: "Failed to retrieve travel records." });
    }
  });

  app.delete("/api/records", apiKeyAuth, async (req, res) => {
    try {
      if (!req.user) return res.status(401).json({ message: "User not authenticated" });
      await storage.clearAllTravelRecords((req.user as any).id);
      res.status(200).json({ message: "History cleared successfully" });
    } catch (error) {
      console.error("Error clearing history:", error);
      res.status(500).json({ message: "Failed to clear history" });
    }
  });

  // Search endpoint - aggregates data from all APIs
  app.post("/api/search", apiKeyAuth, async (req, res) => {
    try {
      if (!req.user) return res.status(401).json({ message: "User not authenticated" });
      const userId = (req.user as any).id;
      const { country, date } = searchRequestSchema.parse(req.body);

      // Check if we have recent data for this country AND date match (if date provided)
      // For simplicity, we'll skip cache if date is provided to ensure fresh date-specific data
      if (!date) {
        const existingRecord = await storage.getTravelRecord(userId, country);
        if (existingRecord && isRecent(existingRecord.searchTimestamp)) {
          return res.json(existingRecord.data);
        }
      }

      // First fetch country data to get the ISO country code and coordinates
      const countryInfoResult = await Promise.allSettled([fetchCountryInfo(country)]);

      if (countryInfoResult[0].status === "rejected" || !countryInfoResult[0].value) {
        return res.status(404).json({
          message: `Country "${country}" not found. Please check the spelling and try again.`
        });
      }

      const countryData = countryInfoResult[0].value;
      const [lat, lon] = countryData.latlng || [0, 0];

      // Determine if we need specific date weather
      let weatherPromise;
      if (date) {
        weatherPromise = fetchWeatherForDate(lat, lon, new Date(date), countryData.capital?.[0] || country);
      } else {
        weatherPromise = fetchWeatherData(countryData.capital?.[0] || country);
      }

      // Now fetch weather, travel advisory, air quality, and UV index
      const [weatherData, advisoryData, airQualityData, uvData] = await Promise.allSettled([
        weatherPromise,
        fetchTravelAdvisory(countryData.cca2),
        fetchAirQuality(lat, lon),
        fetchUVIndex(lat, lon),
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
          coordinates: {
            lat: lat,
            lng: lon
          }
        },
        safety: buildSafetyInfo(advisoryData),
        weather: await buildWeatherInfo(weatherData, countryData.capital?.[0] || countryData.name.common),
        airQuality: buildAirQualityInfo(airQualityData),
        uvIndex: buildUVIndexInfo(uvData),
        emergencyContacts: getEmergencyContacts(countryData.cca2),
        timeZone: getTimeZoneInfo(
          (weatherData.status === 'fulfilled' && weatherData.value?.timezone !== undefined)
            ? weatherData.value.timezone
            : countryData.timezones?.[0]
        ),
      };

      // Validate the aggregated data
      const validatedData = CountryDataSchema.parse(aggregatedData);

      // Save to storage (only if no specific date, to keep "current" cache clean)
      if (!date) {
        await storage.saveTravelRecord(userId, {
          countryName: country,
          countryCode: countryData.cca2,
          data: validatedData,
        });
      }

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

  // ... (Rest of routes remain same)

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

async function fetchWeatherForDate(lat: number, lon: number, date: Date, locationName: string): Promise<WeatherResponse | null> {
  try {
    // Format date as YYYY-MM-DD
    const dateStr = date.toISOString().split('T')[0];

    // OpenMeteo API for historical/forecast data
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,weathercode,windspeed_10m_max,winddirection_10m_dominant&current_weather=true&start_date=${dateStr}&end_date=${dateStr}&timezone=auto`
    );

    if (!response.ok) {
      throw new Error(`OpenMeteo API failed: ${response.status}`);
    }

    const data = await response.json();

    // Map OpenMeteo WMO codes to OpenWeatherMap-like structure for compatibility
    const daily = data.daily;
    const tempMax = daily.temperature_2m_max[0];
    const tempMin = daily.temperature_2m_min[0];
    const avgTemp = (tempMax + tempMin) / 2;
    const windSpeed = daily.windspeed_10m_max[0] / 3.6; // km/h to m/s
    const windDir = daily.winddirection_10m_dominant[0];
    const weatherCode = daily.weathercode[0];

    // Simple WMO code mapping
    let description = "Clear sky";
    let main = "Clear";
    if (weatherCode > 0 && weatherCode <= 3) { description = "Partly cloudy"; main = "Clouds"; }
    else if (weatherCode >= 45 && weatherCode <= 48) { description = "Fog"; main = "Fog"; }
    else if (weatherCode >= 51 && weatherCode <= 67) { description = "Drizzle/Rain"; main = "Rain"; }
    else if (weatherCode >= 71 && weatherCode <= 77) { description = "Snow"; main = "Snow"; }
    else if (weatherCode >= 80 && weatherCode <= 82) { description = "Showers"; main = "Rain"; }
    else if (weatherCode >= 95) { description = "Thunderstorm"; main = "Thunderstorm"; }

    return {
      main: {
        temp: avgTemp,
        feels_like: avgTemp, // Approximation
        humidity: 70, // Mock value as daily agg doesn't give this easily without hourly
        pressure: 1013, // Mock
      },
      weather: [{
        main: main,
        description: description
      }],
      visibility: 10000,
      wind: { speed: windSpeed, deg: windDir },
      clouds: { all: 20 },
      name: locationName,
      sys: { country: "Unknown" },
      coord: { lat, lon }
    };

  } catch (error) {
    console.error("Date specific weather error:", error);
    return null;
  }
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

async function fetchAirQuality(lat: number, lon: number): Promise<AirQualityResponse | null> {
  try {
    const apiKey = process.env.OPENWEATHER_API_KEY || process.env.OPENWEATHERMAP_API_KEY;
    if (!apiKey) return null;

    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`
    );

    if (!response.ok) {
      throw new Error(`Air Quality API failed: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Air Quality API error:", error);
    return null;
  }
}

async function fetchUVIndex(lat: number, lon: number): Promise<UVIndexResponse | null> {
  try {
    // Using OpenMeteo for free UV index data
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=uv_index_max&hourly=uv_index&timezone=auto&forecast_days=1`
    );

    if (!response.ok) {
      throw new Error(`UV Index API failed: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("UV Index API error:", error);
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

function buildUVIndexInfo(uvResult: PromiseSettledResult<UVIndexResponse | null>) {
  if (uvResult.status === "rejected" || !uvResult.value) {
    return getMockUVIndex();
  }

  const uv = uvResult.value;
  const currentHour = new Date().getHours();
  const currentUV = uv.hourly.uv_index[currentHour] || 0;
  const maxUV = uv.daily.uv_index_max[0] || 0;

  let level = "Low";
  if (currentUV >= 3) level = "Moderate";
  if (currentUV >= 6) level = "High";
  if (currentUV >= 8) level = "Very High";
  if (currentUV >= 11) level = "Extreme";

  return {
    current: Math.round(currentUV),
    max: Math.round(maxUV),
    level
  };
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
    windSpeed: 0,
    windDirection: 0,
    pressure: 0,
    cloudiness: 0,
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
    windSpeed: weather.wind.speed,
    windDirection: weather.wind.deg || 0,
    pressure: weather.main.pressure,
    cloudiness: weather.clouds?.all || 0,
    feels_like: weather.main.feels_like,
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

function buildAirQualityInfo(aqResult: PromiseSettledResult<AirQualityResponse | null>) {
  if (aqResult.status === "rejected" || !aqResult.value) {
    return getMockAirQuality();
  }

  const aq = aqResult.value.list[0];

  // Generate a mock forecast based on current value for visual consistency
  const currentAQI = aq.main.aqi * 20; // Scale 1-5 to approx 0-100 for display
  const forecast = Array.from({ length: 7 }, (_, i) => ({
    time: `${(i * 3 + 3).toString().padStart(2, '0')}:00`,
    value: Math.max(10, Math.min(100, currentAQI + (Math.random() * 20 - 10)))
  }));

  return {
    aqi: currentAQI,
    pm2_5: aq.components.pm2_5,
    pm10: aq.components.pm10,
    no2: aq.components.no2,
    forecast
  };
}

function getMockAirQuality() {
  return {
    aqi: 61,
    pm2_5: 14.6,
    pm10: 15.7,
    no2: 9.9,
    forecast: [
      { time: '03:00', value: 30 },
      { time: '06:00', value: 40 },
      { time: '09:00', value: 45 },
      { time: '12:00', value: 55 },
      { time: '15:00', value: 60 },
      { time: '18:00', value: 58 },
      { time: '21:00', value: 58 },
    ]
  };
}

function getMockUVIndex() {
  return {
    current: 9,
    max: 11,
    level: "Very High"
  };
}

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface EmergencyData {
  country: { name: string; ISOCode: string };
  police: { all: string[] };
  ambulance: { all: string[] };
  fire: { all: string[] };
}

let emergencyData: EmergencyData[] = [];

try {
  const dataPath = path.join(__dirname, 'data', 'emergency-numbers.json');
  if (fs.existsSync(dataPath)) {
    const rawData = fs.readFileSync(dataPath, 'utf-8');
    emergencyData = JSON.parse(rawData);
    console.log(`Loaded ${emergencyData.length} emergency records.`);
  } else {
    console.warn("Emergency numbers data file not found at:", dataPath);
  }
} catch (error) {
  console.error("Failed to load emergency numbers:", error);
}

function getEmergencyContacts(countryCode: string) {
  const record = emergencyData.find(r => r.country.ISOCode === countryCode);

  if (record) {
    return {
      police: record.police.all[0] || "112",
      medical: record.ambulance.all[0] || "112",
      tourist: "112" // Default fallback as tourist specific numbers are rare in this dataset
    };
  }

  // Fallback to hardcoded list if not found in JSON (though JSON covers most)
  const emergencyNumbers: Record<string, any> = {
    US: { police: "911", medical: "911", tourist: "1-888-407-4747" },
    GB: { police: "999", medical: "999", tourist: "0300 456 0000" },
    JP: { police: "110", medical: "119", tourist: "050-3816-2787" },
    FR: { police: "17", medical: "15", tourist: "01 42 96 12 02" },
    DE: { police: "110", medical: "112", tourist: "030 25 00 23 17" },
    AU: { police: "000", medical: "000", tourist: "1300 139 281" },
    CA: { police: "911", medical: "911", tourist: "1-800-387-3124" },
    default: { police: "112", medical: "112", tourist: "112" },
  };

  return emergencyNumbers[countryCode] || emergencyNumbers.default;
}


function isRecent(timestamp: Date): boolean {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  return timestamp > oneHourAgo;
}