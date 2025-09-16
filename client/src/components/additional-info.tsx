import { useToast } from "@/hooks/use-toast";

interface AdditionalInfoProps {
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
  countryName: string;
}

export default function AdditionalInfo({ emergencyContacts, timeZone, countryName }: AdditionalInfoProps) {
  const { toast } = useToast();

  const handleSaveToFavorites = () => {
    toast({
      title: "Saved to Favorites",
      description: `${countryName} has been saved to your favorites.`,
    });
  };

  const handleDownloadReport = () => {
    toast({
      title: "Download Started",
      description: `Generating travel report for ${countryName}...`,
    });
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Travel Information for ${countryName}`,
        text: `Check out the travel safety and weather information for ${countryName}`,
        url: window.location.href,
      });
    } else {
      toast({
        title: "Share Link",
        description: "Link copied to clipboard!",
      });
      navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <section className="mt-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Emergency Contacts */}
        <div className="bg-card rounded-lg border border-border p-6 shadow-sm">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-destructive/10 p-2 rounded-md">
              <i className="fas fa-phone text-destructive text-lg" data-testid="icon-emergency"></i>
            </div>
            <h3 className="text-lg font-semibold text-foreground" data-testid="text-emergency-title">
              Emergency Contacts
            </h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Police:</span>
              <span className="text-foreground font-medium" data-testid="text-police">
                {emergencyContacts.police}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Fire/Medical:</span>
              <span className="text-foreground font-medium" data-testid="text-medical">
                {emergencyContacts.medical}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tourist Hotline:</span>
              <span className="text-foreground font-medium" data-testid="text-tourist">
                {emergencyContacts.tourist}
              </span>
            </div>
          </div>
        </div>

        {/* Time Zone Info */}
        <div className="bg-card rounded-lg border border-border p-6 shadow-sm">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-chart-1/10 p-2 rounded-md">
              <i className="fas fa-clock text-chart-1 text-lg" data-testid="icon-time"></i>
            </div>
            <h3 className="text-lg font-semibold text-foreground" data-testid="text-timezone-title">
              Time Zone
            </h3>
          </div>
          <div className="space-y-3">
            <div>
              <div className="text-2xl font-bold text-foreground" data-testid="text-current-time">
                {timeZone.currentTime}
              </div>
              <div className="text-sm text-muted-foreground" data-testid="text-timezone">
                {timeZone.zone}
              </div>
            </div>
            <div className="text-sm text-muted-foreground" data-testid="text-current-date">
              {timeZone.date}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-card rounded-lg border border-border p-6 shadow-sm">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-secondary/10 p-2 rounded-md">
              <i className="fas fa-bookmark text-secondary text-lg" data-testid="icon-actions"></i>
            </div>
            <h3 className="text-lg font-semibold text-foreground" data-testid="text-actions-title">
              Quick Actions
            </h3>
          </div>
          <div className="space-y-3">
            <button 
              className="w-full bg-primary text-primary-foreground py-2 px-4 rounded-md text-sm font-medium hover:bg-primary/90 transition-colors duration-200"
              onClick={handleSaveToFavorites}
              data-testid="button-save-favorites"
            >
              <i className="fas fa-heart mr-2"></i>
              Save to Favorites
            </button>
            <button 
              className="w-full bg-secondary text-secondary-foreground py-2 px-4 rounded-md text-sm font-medium hover:bg-secondary/90 transition-colors duration-200"
              onClick={handleDownloadReport}
              data-testid="button-download-report"
            >
              <i className="fas fa-download mr-2"></i>
              Download Report
            </button>
            <button 
              className="w-full bg-accent text-accent-foreground py-2 px-4 rounded-md text-sm font-medium hover:bg-accent/90 transition-colors duration-200"
              onClick={handleShare}
              data-testid="button-share"
            >
              <i className="fas fa-share mr-2"></i>
              Share Info
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
