interface SearchSectionProps {
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  onSearch: () => void;
  isLoading: boolean;
}

export default function SearchSection({ 
  searchQuery, 
  onSearchQueryChange, 
  onSearch, 
  isLoading 
}: SearchSectionProps) {
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      onSearch();
    }
  };

  return (
    <section className="mb-8">
      <div className="bg-card rounded-lg border border-border p-6 shadow-sm">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-semibold text-foreground mb-2" data-testid="text-search-title">
            Search Travel Information
          </h2>
          <p className="text-muted-foreground" data-testid="text-search-description">
            Get comprehensive safety, weather, and country information for your destination
          </p>
        </div>
        
        <div className="max-w-md mx-auto">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Enter country name (e.g., Japan, Brazil)"
              className="w-full px-4 py-3 pl-12 pr-24 bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent text-foreground placeholder-muted-foreground"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isLoading}
              data-testid="input-search-country"
            />
            <i className="fas fa-search absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground"></i>
            <button 
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-primary text-primary-foreground px-4 py-1.5 rounded text-sm font-medium hover:bg-primary/90 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={onSearch}
              disabled={isLoading || !searchQuery.trim()}
              data-testid="button-search"
            >
              {isLoading ? 'Searching...' : 'Search'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
