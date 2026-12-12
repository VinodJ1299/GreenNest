import { useEffect, useState } from 'react';
import { Sprout, Leaf, Sun, Droplets } from 'lucide-react';
import { checkApiHealth } from '../services/healthService';

function HomePage() {
  const [apiStatus, setApiStatus] = useState('checking');

  useEffect(() => {
    let isMounted = true;

    checkApiHealth()
      .then((data) => {
        if (isMounted && data?.status === 'success') {
          setApiStatus('connected');
        }
      })
      .catch(() => {
        if (isMounted) {
          setApiStatus('offline');
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-green-50 to-white text-emerald-950 flex flex-col">
      {/* Header */}
      <header className="border-b border-emerald-200/70 bg-white/80 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-600 text-white shadow-sm">
              <Sprout className="w-6 h-6" />
            </div>
            <span className="text-xl font-bold tracking-tight text-emerald-900">
              GreenNest
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`text-xs font-medium px-3 py-1 rounded-full ${
                apiStatus === 'connected'
                  ? 'bg-emerald-100 text-emerald-800'
                  : apiStatus === 'offline'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {apiStatus === 'connected'
                ? 'API Connected'
                : apiStatus === 'offline'
                ? 'API Offline'
                : 'Checking API...'}
            </span>
            <span className="text-xs font-medium uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
              Day 1 Setup
            </span>
          </div>
        </div>
      </header>

      {/* Main Welcome Section */}
      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="max-w-3xl w-full text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100/80 text-emerald-800 text-sm font-medium">
            <Leaf className="w-4 h-4 text-emerald-600" />
            <span>Online Nursery &amp; Gardening Services Platform</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-emerald-950 leading-tight">
            Bring Nature Closer to Home with{' '}
            <span className="text-emerald-600">GreenNest</span>
          </h1>

          <p className="text-lg text-emerald-800/80 max-w-2xl mx-auto leading-relaxed">
            Your MERN stack workspace is initialized and ready. Soon, this
            platform will connect plant lovers with healthy nursery plants,
            garden essentials, and expert gardening care services.
          </p>

          {/* Simple Feature Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-4 text-left">
            <div className="p-5 rounded-2xl bg-white border border-emerald-100 shadow-sm">
              <Sprout className="w-6 h-6 text-emerald-600 mb-3" />
              <h2 className="font-semibold text-emerald-950 mb-1">
                Curated Plants
              </h2>
              <p className="text-sm text-emerald-800/75">
                Indoor, outdoor, and seasonal nursery plants grown with care.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-emerald-100 shadow-sm">
              <Sun className="w-6 h-6 text-emerald-600 mb-3" />
              <h2 className="font-semibold text-emerald-950 mb-1">
                Garden Setup
              </h2>
              <p className="text-sm text-emerald-800/75">
                Balcony, terrace, and backyard gardening services tailored to
                your space.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-emerald-100 shadow-sm">
              <Droplets className="w-6 h-6 text-emerald-600 mb-3" />
              <h2 className="font-semibold text-emerald-950 mb-1">
                Ongoing Care
              </h2>
              <p className="text-sm text-emerald-800/75">
                Guidance and maintenance to keep every leaf thriving.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-emerald-100 py-6 text-center text-sm text-emerald-700/80">
        GreenNest &copy; {new Date().getFullYear()} &middot; MERN Stack
        Foundation
      </footer>
    </div>
  );
}

export default HomePage;
