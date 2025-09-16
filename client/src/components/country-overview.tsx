interface CountryOverviewProps {
  country: {
    name: string;
    capital: string;
    population: number;
    currency: string;
    flag: string;
    code: string;
  };
}

export default function CountryOverview({ country }: CountryOverviewProps) {
  const formatPopulation = (population: number) => {
    if (population >= 1000000) {
      return `${(population / 1000000).toFixed(1)} million`;
    } else if (population >= 1000) {
      return `${(population / 1000).toFixed(1)}K`;
    }
    return population.toLocaleString();
  };

  return (
    <section className="mb-8">
      <div className="bg-card rounded-lg border border-border p-6 shadow-sm">
        <div className="flex items-start space-x-6">
          <div className="flex-shrink-0">
            <img 
              src={country.flag} 
              alt={`${country.name} Flag`} 
              className="w-24 h-16 object-cover rounded border border-border"
              data-testid={`img-flag-${country.code}`}
            />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-country-name">
              {country.name}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Capital:</span>
                <span className="ml-2 text-foreground font-medium" data-testid="text-capital">
                  {country.capital}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Population:</span>
                <span className="ml-2 text-foreground font-medium" data-testid="text-population">
                  {formatPopulation(country.population)}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Currency:</span>
                <span className="ml-2 text-foreground font-medium" data-testid="text-currency">
                  {country.currency}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
