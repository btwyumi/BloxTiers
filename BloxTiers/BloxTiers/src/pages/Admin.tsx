import { useState, useEffect } from "react";
import { Navbar } from "../components/layout/Navbar";
import { AdminLogin } from "../components/admin/AdminLogin";
import { PlayerDashboard } from "../components/admin/PlayerDashboard";

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const auth = localStorage.getItem("admin_auth");
    if (auth === "true") {
      setIsAuthenticated(true);
    }
    setIsChecking(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("admin_auth");
    setIsAuthenticated(false);
  };

  if (isChecking) return null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl md:text-5xl font-display font-extrabold uppercase tracking-tight">
              Command <span className="text-primary">Center</span>
            </h1>
            <p className="text-muted-foreground mt-1">Manage rankings, tiers, and player data.</p>
          </div>
          
          {isAuthenticated && (
            <button 
              onClick={handleLogout}
              className="text-xs font-display font-bold uppercase tracking-widest text-muted-foreground hover:text-white px-4 py-2 border border-white/5 rounded-md hover:bg-white/5 transition-colors"
            >
              Sign Out
            </button>
          )}
        </div>

        {isAuthenticated ? (
          <PlayerDashboard />
        ) : (
          <AdminLogin onSuccess={() => setIsAuthenticated(true)} />
        )}
      </main>
    </div>
  );
}
