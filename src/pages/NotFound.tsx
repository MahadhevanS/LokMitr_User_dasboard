import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center gradient-hero">
      <div className="text-center text-white space-y-6">
        <h1 className="mb-4 text-6xl font-bold">404</h1>
        <div className="space-y-2">
          <p className="text-xl">Oops! This page doesn't exist</p>
          <p className="text-white/80">The community issue you're looking for might have been moved or deleted.</p>
        </div>
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-6 py-3 rounded-lg border border-white/20 hover:bg-white/20 transition-civic"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
