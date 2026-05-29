"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { 
  Car as CarIcon, 
  Fuel, 
  Shield, 
  IndianRupee, 
  Cpu, 
  Sparkles, 
  Star, 
  LogOut, 
  RefreshCw, 
  Lock, 
  User, 
  ChevronRight, 
  AlertCircle,
  Wrench
} from "lucide-react";
import { recommendCars, RecommendationResult } from "./actions/recommend";

export default function Home() {
  // Auth state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  // Search state
  const [query, setQuery] = useState("");
  const [isPending, startTransition] = useTransition();
  const [results, setResults] = useState<RecommendationResult | null>(null);
  const [searchError, setSearchError] = useState("");

  // Handle mock login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === "admin" && password === "admin123") {
      setIsLoggedIn(true);
      setAuthError("");
    } else {
      setAuthError("Invalid username or password. Please use the credentials displayed below.");
    }
  };

  // Handle recommendation search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setSearchError("");
    startTransition(async () => {
      try {
        const data = await recommendCars(query);
        setResults(data);
      } catch (err: any) {
        console.error(err);
        setSearchError(err.message || "Failed to generate recommendations. Please verify process.env.GEMINI_API_KEY.");
      }
    });
  };

  // Preset search suggestions
  const presetSuggestions = [
    {
      label: "Family Automatic SUV",
      text: "I need an automatic car under 15 Lakhs for daily city traffic, but it should be spacious enough for a small family."
    },
    {
      label: "Rugged Off-road Adventure",
      text: "Show me a rugged manual off-roader with great safety under 20 Lakhs for weekend adventure trips."
    },
    {
      label: "Eco-friendly EV Commute",
      text: "I want a premium electric SUV under 25 Lakhs for my daily office commute. Must have great tech and comfort."
    }
  ];

  const handleSuggestionClick = (text: string) => {
    setQuery(text);
  };

  const handleReset = () => {
    setQuery("");
    setResults(null);
    setSearchError("");
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUsername("");
    setPassword("");
    setResults(null);
    setQuery("");
  };

  // Auth Screen View
  if (!isLoggedIn) {
    return (
      <main className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans select-none">
        {/* Background Glowing Blobs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-[100px] pointer-events-none animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-600/20 rounded-full blur-[100px] pointer-events-none animate-pulse"></div>

        <div className="w-full max-w-md bg-slate-900/80 border border-slate-800 rounded-3xl p-8 backdrop-blur-xl shadow-2xl relative z-10">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-tr from-violet-600 to-indigo-500 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30 mb-4 animate-bounce">
              <CarIcon className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-indigo-200 to-fuchsia-400">
              CarFinder AI
            </h1>
            <p className="text-sm text-slate-400 mt-2 text-center font-medium">
              AI-Native Car Recommendations Powered by Gemini
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Username
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <User className="w-5 h-5" />
                </span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="w-full pl-11 pr-4 py-3 bg-slate-955/60 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <Lock className="w-5 h-5" />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-11 pr-4 py-3 bg-slate-955/60 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm"
                />
              </div>
            </div>

            {authError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold rounded-xl transition-all duration-300 transform active:scale-95 hover:shadow-lg hover:shadow-indigo-500/25 flex items-center justify-center gap-2 group cursor-pointer"
            >
              Sign In
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          {/* Credentials Card */}
          <div className="mt-8 pt-6 border-t border-slate-800/80 text-center">
            <span className="text-xs text-slate-500 font-medium uppercase tracking-wider block mb-2.5">
              Demo Credentials (Visible)
            </span>
            <div className="inline-flex gap-4 px-4 py-2 bg-slate-950/80 border border-slate-800/60 rounded-xl text-xs text-slate-300 font-mono">
              <div>
                <span className="text-slate-500">User:</span> admin
              </div>
              <div className="border-l border-slate-800/80 h-4 self-center"></div>
              <div>
                <span className="text-slate-500">Pass:</span> admin123
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // Dashboard View
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none relative overflow-x-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-indigo-900/15 via-transparent to-transparent rounded-full pointer-events-none"></div>

      {/* Header */}
      <header className="border-b border-slate-900 bg-slate-950/60 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-tr from-violet-600 to-indigo-500 rounded-xl flex items-center justify-center shadow shadow-indigo-500/20">
              <CarIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-300 to-indigo-200">
                CarFinder AI
              </span>
              <span className="ml-1.5 px-2 py-0.5 text-[10px] font-semibold text-indigo-400 bg-indigo-400/10 border border-indigo-400/20 rounded-full">
                Gemini Pipeline
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-slate-900 rounded-full border border-slate-800">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-xs text-slate-400 font-medium">Session: Admin</span>
            </div>
            <button
              onClick={handleLogout}
              className="px-3.5 py-1.5 bg-slate-900 hover:bg-rose-500/10 hover:text-rose-400 text-slate-300 text-xs font-semibold rounded-lg border border-slate-800 hover:border-rose-500/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full relative z-10">
        
        {/* Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
          <div className="lg:col-span-7 space-y-4 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-xs font-medium text-violet-300 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              Efficient Multi-Step AI Reasoning
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Get Custom Car Picks <br className="hidden sm:inline" />
              With <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-indigo-300 to-fuchsia-400">Zero Token Waste</span>
            </h1>
            <p className="text-sm md:text-base text-slate-400 max-w-xl mx-auto lg:mx-0">
              Enter your lifestyle preferences. CarFinder AI runs a 2-step Gemini pipeline (Intent Extraction and Pitch Generation) while handling the heavy data filtering locally on your browser server.
            </p>
          </div>
          
          <div className="lg:col-span-5 hidden lg:block">
            <div className="relative w-full aspect-square max-w-[360px] mx-auto rounded-3xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-900/60">
              <Image 
                src="/hero_carfinder_ai.png" 
                alt="Car Silhouette Design"
                fill
                priority
                className="object-cover"
              />
            </div>
          </div>
        </div>

        {/* Input Card Container */}
        <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 md:p-8 backdrop-blur-md mb-12 shadow-xl">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2.5">
            <Cpu className="w-5 h-5 text-indigo-400" />
            Describe Your Ideal Car
          </h2>

          <form onSubmit={handleSearch} className="space-y-6">
            <div className="relative">
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g., I need an automatic car under 15 Lakhs for daily city traffic, but it should be spacious enough for a small family."
                rows={3}
                required
                className="w-full px-5 py-4 bg-slate-950/80 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-sm leading-relaxed"
              />
            </div>

            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 pt-2">
              <div className="w-full">
                <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-2">
                  Or click a quick suggestion:
                </span>
                <div className="flex flex-wrap gap-2">
                  {presetSuggestions.map((s, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSuggestionClick(s.text)}
                      className="px-3.5 py-2 bg-slate-955 hover:bg-slate-800 text-xs text-slate-300 font-semibold rounded-lg border border-slate-800 transition-all hover:-translate-y-0.5 cursor-pointer"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 w-full lg:w-auto shrink-0 justify-end">
                {results && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-4 py-3 bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200 text-sm font-semibold rounded-xl transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Clear
                  </button>
                )}
                
                <button
                  type="submit"
                  disabled={isPending || !query.trim()}
                  className="px-6 py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold text-sm rounded-xl transition-all shadow-md shadow-indigo-600/10 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-indigo-600 disabled:hover:to-violet-600"
                >
                  {isPending ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Analysing Pipeline...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 animate-pulse" />
                      Find Recommendations
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>

          {searchError && (
            <div className="mt-6 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm rounded-xl flex items-start gap-3 animate-fade-in">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-rose-300 text-xs">Pipeline Execution Error</h4>
                <p className="text-xs text-rose-400/90 mt-1">{searchError}</p>
              </div>
            </div>
          )}
        </section>

        {/* Loading Skeletons */}
        {isPending && (
          <section className="space-y-6 animate-pulse">
            {/* Extracted AI Info Skeleton */}
            <div className="h-14 bg-slate-900 border border-slate-800 rounded-xl"></div>
            
            {/* Cards Grid Skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-[440px] flex flex-col justify-between">
                  <div className="space-y-4">
                    {/* Pitch callout block */}
                    <div className="h-16 bg-slate-800/80 rounded-xl"></div>
                    <div className="h-6 bg-slate-800 w-2/3 rounded-md mt-6"></div>
                    <div className="h-4 bg-slate-800 w-1/2 rounded-md"></div>
                    
                    {/* Specs grid */}
                    <div className="grid grid-cols-2 gap-4 mt-8">
                      <div className="h-8 bg-slate-800 rounded-lg"></div>
                      <div className="h-8 bg-slate-800 rounded-lg"></div>
                      <div className="h-8 bg-slate-800 rounded-lg"></div>
                      <div className="h-8 bg-slate-800 rounded-lg"></div>
                    </div>
                  </div>
                  <div className="h-10 bg-slate-800 rounded-xl mt-6"></div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Recommendation Results Grid */}
        {!isPending && results && (
          <section className="space-y-6">
            
            {/* Pipeline Step 1 & 2 Metadata Bar */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-lg">
                  <Cpu className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    Step 1: Extracted Parameters
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Gemini isolated user parameters for strict local processing.
                  </p>
                </div>
              </div>
              
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 font-medium">
                  <strong className="text-indigo-400 font-semibold">Budget:</strong> Max ₹{results.extractedParams.max_price}L
                </span>
                <span className="text-xs px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 font-medium">
                  <strong className="text-indigo-400 font-semibold">Transmission:</strong> {results.extractedParams.transmission}
                </span>
                {results.extractedParams.lifestyle_keywords.map((kw, idx) => (
                  <span key={idx} className="text-xs px-2.5 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 rounded-lg uppercase tracking-wider font-semibold">
                    {kw}
                  </span>
                ))}
                {results.fallbackTriggered && (
                  <span className="text-xs px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-300 rounded-lg font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    Fallback Triggered
                  </span>
                )}
              </div>
            </div>

            {/* Results Header */}
            <div className="flex items-center justify-between pt-2">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                Top 3 Matches for You
              </h3>
              <span className="text-xs text-slate-400 font-medium">
                Sorted locally by keyword frequency
              </span>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {results.cars.map((car) => (
                <article 
                  key={car.id} 
                  className="bg-slate-900/60 border border-slate-800 rounded-2xl flex flex-col justify-between overflow-hidden hover:border-slate-700/80 transition-all duration-300 shadow-lg relative group hover:shadow-indigo-500/5 hover:-translate-y-1"
                >
                  <div className="p-6 space-y-5">
                    {/* Personalized Pitch callout box at the top */}
                    {car.pitch && (
                      <div className="p-4 bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border border-violet-500/20 rounded-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-tr from-violet-500/10 to-transparent rounded-bl-xl pointer-events-none"></div>
                        <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1.5 mb-1.5">
                          <Sparkles className="w-3 h-3" />
                          AI Personalized Pitch
                        </span>
                        <p className="text-xs text-slate-200 leading-relaxed font-medium">
                          {car.pitch}
                        </p>
                      </div>
                    )}

                    {/* Brand & Variant details */}
                    <div>
                      <span className="text-xs text-indigo-400 font-semibold tracking-wide uppercase">
                        {car.make}
                      </span>
                      <h4 className="text-xl font-bold text-white mt-0.5">
                        {car.model}
                      </h4>
                      <p className="text-xs text-slate-400 font-medium">
                        {car.variant} • <span className="text-slate-350 font-bold">{car.fuel_type}</span>
                      </p>
                    </div>

                    {/* Specifications Grid */}
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <div className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-xl flex items-center gap-2.5">
                        <IndianRupee className="w-4 h-4 text-indigo-400 shrink-0" />
                        <div>
                          <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block">Price</span>
                          <span className="text-xs text-slate-200 font-bold">₹{car.price_lakhs}L</span>
                        </div>
                      </div>

                      <div className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-xl flex items-center gap-2.5">
                        <Fuel className="w-4 h-4 text-indigo-400 shrink-0" />
                        <div>
                          <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block">Mileage</span>
                          <span className="text-xs text-slate-200 font-bold">
                            {car.fuel_type === "EV" ? `${car.mileage_kmpl} km/ch` : `${car.mileage_kmpl} kmpl`}
                          </span>
                        </div>
                      </div>

                      <div className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-xl flex items-center gap-2.5">
                        <Shield className="w-4 h-4 text-indigo-400 shrink-0" />
                        <div>
                          <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block">Safety</span>
                          <span className="text-xs text-slate-200 font-bold flex items-center gap-0.5">
                            {car.safety_rating}
                            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                          </span>
                        </div>
                      </div>

                      <div className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-xl flex items-center gap-2.5">
                        <Wrench className="w-4 h-4 text-indigo-400 shrink-0" />
                        <div>
                          <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block">Gearbox</span>
                          <span className="text-xs text-slate-200 font-bold">{car.transmission}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Summary & Review drawer */}
                  <div className="p-6 bg-slate-950/40 border-t border-slate-800/60 space-y-3">
                    <div>
                      <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Expert Review</span>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {car.expert_summary}
                      </p>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">User Reviews</span>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed italic">
                        "{car.user_reviews}"
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Reset Button (Sticky or Centered Bottom) */}
            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={handleReset}
                className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 text-sm font-semibold rounded-xl border border-slate-800 hover:border-slate-700 transition-all flex items-center gap-2 cursor-pointer shadow-lg"
              >
                <RefreshCw className="w-4 h-4" />
                Reset & Try Another Search
              </button>
            </div>

          </section>
        )}

      </div>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-xs text-slate-500 font-semibold tracking-wide">
            CarFinder AI © 2026. Made with next-generation web technologies.
          </p>
        </div>
      </footer>
    </main>
  );
}
