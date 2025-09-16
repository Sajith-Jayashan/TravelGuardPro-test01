export default function AppFooter() {
  return (
    <footer className="bg-card border-t border-border mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <i className="fas fa-globe-americas text-primary text-xl" data-testid="icon-footer-logo"></i>
              <span className="text-lg font-semibold text-foreground" data-testid="text-footer-title">
                Global Travel Safety Dashboard
              </span>
            </div>
            <p className="text-muted-foreground text-sm" data-testid="text-footer-description">
              Providing comprehensive travel safety information by aggregating data from trusted sources 
              including Travel Advisory API, OpenWeatherMap, and RestCountries.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-3" data-testid="text-data-sources-title">
              Data Sources
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li data-testid="text-source-advisory">Travel Advisory API</li>
              <li data-testid="text-source-weather">OpenWeatherMap</li>
              <li data-testid="text-source-countries">RestCountries API</li>
              <li data-testid="text-source-emergency">Emergency Services Data</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-3" data-testid="text-support-title">
              Support
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="#" className="hover:text-foreground transition-colors" data-testid="link-api-docs">
                  API Documentation
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground transition-colors" data-testid="link-support">
                  Contact Support
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground transition-colors" data-testid="link-privacy">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground transition-colors" data-testid="link-terms">
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border pt-6 mt-6">
          <p className="text-center text-sm text-muted-foreground" data-testid="text-copyright">
            © 2024 Global Travel Safety Dashboard. All rights reserved. Data updated in real-time.
          </p>
        </div>
      </div>
    </footer>
  );
}
