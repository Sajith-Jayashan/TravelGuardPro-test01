export interface CountryData {
  country: {
    name: string;
    capital: string;
    population: number;
    currency: string;
    flag: string;
    code: string;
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
    feelsLike: number;
    forecast: Array<{
      day: string;
      icon: string;
      highTemp: number;
      lowTemp: number;
    }>;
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
