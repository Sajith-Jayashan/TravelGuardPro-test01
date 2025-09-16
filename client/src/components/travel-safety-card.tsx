interface TravelSafetyCardProps {
  safety: {
    level: string;
    percentage: number;
    advisory: string;
    healthInfo: Array<{
      type: 'check' | 'warning' | 'info';
      message: string;
    }>;
  };
}

export default function TravelSafetyCard({ safety }: TravelSafetyCardProps) {
  const getHealthIcon = (type: string) => {
    switch (type) {
      case 'check':
        return 'fas fa-check-circle text-chart-2';
      case 'warning':
        return 'fas fa-exclamation-triangle text-chart-3';
      case 'info':
      default:
        return 'fas fa-info-circle text-primary';
    }
  };

  return (
    <section className="space-y-6">
      <div className="bg-card rounded-lg border border-border p-6 shadow-sm">
        <div className="flex items-center space-x-3 mb-4">
          <div className="bg-primary/10 p-2 rounded-md">
            <i className="fas fa-shield-alt text-primary text-lg" data-testid="icon-safety"></i>
          </div>
          <h3 className="text-lg font-semibold text-foreground" data-testid="text-safety-title">
            Travel Safety Status
          </h3>
        </div>
        
        {/* Safety Level Indicator */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Safety Level</span>
            <span className="text-sm font-medium text-chart-2" data-testid="text-safety-level">
              {safety.level}
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div 
              className="bg-chart-2 h-2 rounded-full transition-all duration-500" 
              style={{ width: `${safety.percentage}%` }}
              data-testid="progress-safety"
            ></div>
          </div>
        </div>

        {/* Travel Advisory */}
        <div className="bg-accent rounded-md p-4 mb-4">
          <h4 className="font-medium text-accent-foreground mb-2" data-testid="text-advisory-title">
            Current Advisory
          </h4>
          <p className="text-sm text-accent-foreground" data-testid="text-advisory-message">
            {safety.advisory}
          </p>
        </div>

        {/* Health Information */}
        <div className="space-y-3">
          <h4 className="font-medium text-foreground" data-testid="text-health-title">
            Health & Safety
          </h4>
          <div className="space-y-2">
            {safety.healthInfo.map((info, index) => (
              <div key={index} className="flex items-center space-x-2 text-sm">
                <i className={getHealthIcon(info.type)}></i>
                <span className="text-foreground" data-testid={`text-health-${index}`}>
                  {info.message}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
