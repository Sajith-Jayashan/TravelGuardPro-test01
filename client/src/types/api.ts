export interface CountryData {
  country: {
    name: string;
    capital: string;
    population: number;
    currency: string;
    flag: string;
    code: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  safety: {
    level: string;
    percentage: number;
    advisory: string;
    healthInfo: Array<{
      type: 'check' | 'warning' | 'info';
      message: string;
    }>;
  };
  weather: {
    temperature: number;
    description: string;
    location: string;
    visibility: string;
    humidity: number;
    wind: string;
    windSpeed: number;
    windDirection: number;
    pressure: number;
    cloudiness: number;
    feelsLike: number;
    forecast: Array<{
      day: string;
      icon: string;
      highTemp: number;
      lowTemp: number;
    }>;
  };
  airQuality: {
    aqi: number;
    pm2_5: number;
    pm10: number;
    no2: number;
    forecast: Array<{
      time: string;
      value: number;
    }>;
  };
  uvIndex: {
    current: number;
    max: number;
    level: string;
  };
  emergencyContacts: {
    police: string;
    medical: string;
    tourist: string;
  };
  timeZone: {
    currentTime: string;
    zone: string;
    date: string;
  };
}

export interface ApiError {
  message: string;
  details?: any;
}
