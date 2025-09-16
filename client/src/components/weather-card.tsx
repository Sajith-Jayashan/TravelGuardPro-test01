interface WeatherCardProps {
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
}

export default function WeatherCard({ weather }: WeatherCardProps) {
  const getWeatherIcon = (iconName: string) => {
    switch (iconName) {
      case 'sun':
        return 'fas fa-sun text-chart-3';
      case 'cloud-rain':
        return 'fas fa-cloud-rain text-chart-1';
      case 'cloud':
        return 'fas fa-cloud text-muted-foreground';
      case 'cloud-sun':
        return 'fas fa-cloud-sun text-chart-3';
      default:
        return 'fas fa-sun text-chart-3';
    }
  };

  return (
    <section className="space-y-6">
      <div className="bg-card rounded-lg border border-border p-6 shadow-sm">
        <div className="flex items-center space-x-3 mb-4">
          <div className="bg-chart-1/10 p-2 rounded-md">
            <i className="fas fa-cloud-sun text-chart-1 text-lg" data-testid="icon-weather"></i>
          </div>
          <h3 className="text-lg font-semibold text-foreground" data-testid="text-weather-title">
            Current Weather
          </h3>
        </div>

        {/* Current Weather */}
        <div className="text-center mb-6">
          <div className="text-3xl font-bold text-foreground mb-1" data-testid="text-temperature">
            {weather.temperature}°C
          </div>
          <div className="text-muted-foreground mb-2" data-testid="text-weather-description">
            {weather.description}
          </div>
          <div className="text-sm text-muted-foreground" data-testid="text-weather-location">
            {weather.location}
          </div>
        </div>

        {/* Weather Details */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="text-center">
            <i className="fas fa-eye text-muted-foreground mb-1"></i>
            <div className="text-sm text-muted-foreground">Visibility</div>
            <div className="font-medium text-foreground" data-testid="text-visibility">
              {weather.visibility}
            </div>
          </div>
          <div className="text-center">
            <i className="fas fa-tint text-muted-foreground mb-1"></i>
            <div className="text-sm text-muted-foreground">Humidity</div>
            <div className="font-medium text-foreground" data-testid="text-humidity">
              {weather.humidity}%
            </div>
          </div>
          <div className="text-center">
            <i className="fas fa-wind text-muted-foreground mb-1"></i>
            <div className="text-sm text-muted-foreground">Wind</div>
            <div className="font-medium text-foreground" data-testid="text-wind">
              {weather.wind}
            </div>
          </div>
          <div className="text-center">
            <i className="fas fa-thermometer-half text-muted-foreground mb-1"></i>
            <div className="text-sm text-muted-foreground">Feels Like</div>
            <div className="font-medium text-foreground" data-testid="text-feels-like">
              {weather.feelsLike}°C
            </div>
          </div>
        </div>

        {/* 5-Day Forecast */}
        {weather.forecast && weather.forecast.length > 0 && (
          <div className="border-t border-border pt-4">
            <h4 className="font-medium text-foreground mb-3" data-testid="text-forecast-title">
              5-Day Forecast
            </h4>
            <div className="space-y-2">
              {weather.forecast.map((day, index) => (
                <div key={index} className="flex items-center justify-between py-1">
                  <span className="text-sm text-muted-foreground" data-testid={`text-forecast-day-${index}`}>
                    {day.day}
                  </span>
                  <div className="flex items-center space-x-2">
                    <i className={`${getWeatherIcon(day.icon)} text-sm`}></i>
                    <span className="text-sm text-foreground" data-testid={`text-forecast-temp-${index}`}>
                      {day.highTemp}°/{day.lowTemp}°
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
