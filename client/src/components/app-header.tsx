import { useState } from "react";

export default function AppHeader() {
  const [isDark, setIsDark] = useState(false);

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle("dark");
  };

  return (
    <header className="bg-card border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <i className="fas fa-globe-americas text-primary text-2xl" data-testid="icon-logo"></i>
              <h1 className="text-xl font-bold text-foreground" data-testid="text-title">
                Global Travel Safety Dashboard
              </h1>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button 
              className="text-muted-foreground hover:text-foreground transition-colors duration-200"
              onClick={toggleTheme}
              data-testid="button-theme-toggle"
            >
              <i className={`fas ${isDark ? 'fa-sun' : 'fa-moon'} text-lg`}></i>
            </button>
            <button 
              className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-primary/90 transition-colors duration-200"
              data-testid="button-sign-in"
            >
              <i className="fas fa-user mr-2"></i>
              Sign In
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
