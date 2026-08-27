/**
 * HeatShield AI - Human Heat-Health Home Screen
 * Core Philosophy: "WEATHER IS THE INPUT. HUMAN HEALTH IMPACT IS THE PRODUCT."
 * Motto: "KNOW THE HEAT. STAY SAFE."
 * 
 * Target User: General Public & Workers
 * Visual Style: Clean Light Blue + White (#2563EB, #EFF6FF, #F7FAFC, #FFFFFF, #172033)
 * Typography: Inter, clear visual hierarchy, accessible color contrast
 */

import React, { useState } from 'react';
import {
  MapPin,
  RefreshCw,
  Sun,
  CloudSun,
  Cloud,
  CloudRain,
  CloudLightning,
  Wind,
  Droplets,
  Thermometer,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Calendar,
  Bookmark,
  BookmarkCheck,
  Info,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  Activity,
  Heart,
  Moon,
  TrendingUp,
  TrendingDown,
  Users,
  Compass,
  ArrowRight,
  Sparkles,
  ExternalLink,
  HelpCircle,
  Shield,
  LocateFixed,
} from 'lucide-react';
import { CompleteWeatherData, UserLocation } from '../../types/weather';
import { HeatRiskLevel } from '../../types/heatHealth';

interface HumanHeatHomeViewProps {
  weatherData: CompleteWeatherData | null;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  onRefresh: () => void;
  onChangeLocation: () => void;
  onRequestGps?: () => void;
  onNavigateToForecast: () => void;
  onNavigateToMap: () => void;
  onNavigateToPlan?: () => void;
  onSaveLocationBookmark?: (location: UserLocation) => void;
  isBookmarked?: boolean;
  onOpenDataScience?: () => void;
  tempUnit?: 'C' | 'F';
}

export const HumanHeatHomeView: React.FC<HumanHeatHomeViewProps> = ({
  weatherData,
  isLoading,
  isRefreshing,
  error,
  onRefresh,
  onChangeLocation,
  onRequestGps,
  onNavigateToForecast,
  onNavigateToMap,
  onNavigateToPlan,
  onSaveLocationBookmark,
  isBookmarked = false,
  onOpenDataScience,
  tempUnit = 'C',
}) => {
  const [bookmarkSaved, setBookmarkSaved] = useState(false);
  const [showScientificDetails, setShowScientificDetails] = useState(false);
  const [selectedTimelineHour, setSelectedTimelineHour] = useState<number | null>(null);

  const convertTemp = (tempC?: number) => {
    if (tempC == null) return null;
    if (tempUnit === 'F') {
      return Math.round((tempC * 9) / 5 + 32);
    }
    return Math.round(tempC);
  };

  // Weather Icon renderer
  const renderWeatherIcon = (code: number, isDay: boolean, sizeClass: string = 'w-6 h-6') => {
    if (code === 0) {
      return <Sun className={`${sizeClass} text-amber-500`} />;
    } else if (code <= 2) {
      return <CloudSun className={`${sizeClass} text-amber-500`} />;
    } else if (code === 3 || code === 45 || code === 48) {
      return <Cloud className={`${sizeClass} text-slate-400`} />;
    } else if (code >= 51 && code <= 82) {
      return <CloudRain className={`${sizeClass} text-blue-500`} />;
    } else if (code >= 95) {
      return <CloudLightning className={`${sizeClass} text-purple-500`} />;
    }
    return <Sun className={`${sizeClass} text-amber-500`} />;
  };

  const handleBookmarkClick = () => {
    if (weatherData?.location && onSaveLocationBookmark) {
      onSaveLocationBookmark(weatherData.location);
      setBookmarkSaved(true);
      setTimeout(() => setBookmarkSaved(false), 2500);
    }
  };

  if (isLoading && !weatherData) {
    return (
      <div className="py-24 flex flex-col items-center justify-center space-y-4 text-center">
        <div className="relative">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center">
            <Flame className="w-7 h-7 text-blue-600 animate-pulse" />
          </div>
          <RefreshCw className="w-4 h-4 text-blue-500 animate-spin absolute -top-1 -right-1" />
        </div>
        <div className="space-y-1">
          <h3 className="font-semibold text-[#172033] text-base">Calculating your heat risk score...</h3>
          <p className="text-xs text-[#64748B] max-w-sm">
            Retrieving real atmospheric measurements for your exact coordinates and computing human thermal stress.
          </p>
        </div>
      </div>
    );
  }

  if (error && !weatherData) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 bg-white rounded-3xl border border-[#DCE6F2] text-center space-y-4 shadow-xs">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-200">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-semibold text-[#172033] text-base">Unable to calculate your heat risk right now</h3>
          <p className="text-xs text-[#64748B] mt-1">
            Please verify your internet connection, enable GPS, or select a different location.
          </p>
        </div>
        <div className="pt-2 flex gap-3 justify-center">
          {onRequestGps && (
            <button
              onClick={onRequestGps}
              className="py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <LocateFixed className="w-4 h-4" />
              <span>Use My Exact GPS</span>
            </button>
          )}
          <button
            onClick={onRefresh}
            className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
          <button
            onClick={onChangeLocation}
            className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all cursor-pointer"
          >
            Search Location
          </button>
        </div>
      </div>
    );
  }

  if (!weatherData) return null;

  const { current, location, analysis, hourly, daily, sourceTimestamp } = weatherData;

  // Format updated timestamp
  const formatUpdateTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Color mappings for Main Risk Card
  const getRiskCardTheme = (level: HeatRiskLevel) => {
    switch (level) {
      case 'Extreme':
        return {
          pillClass: 'bg-purple-700 text-white',
          badgeBg: 'bg-purple-100 text-purple-900 border-purple-300',
          accentText: 'text-purple-700',
          indicatorBorder: 'border-purple-200',
          barGradient: 'from-purple-600 to-indigo-700',
          cardBorder: 'border-purple-200',
          softBg: 'bg-purple-50/60',
          dot: '🟣',
        };
      case 'Very High':
        return {
          pillClass: 'bg-rose-600 text-white',
          badgeBg: 'bg-rose-100 text-rose-900 border-rose-300',
          accentText: 'text-rose-600',
          indicatorBorder: 'border-rose-200',
          barGradient: 'from-rose-500 to-rose-700',
          cardBorder: 'border-rose-200',
          softBg: 'bg-rose-50/60',
          dot: '🔴',
        };
      case 'High':
        return {
          pillClass: 'bg-orange-500 text-white',
          badgeBg: 'bg-orange-100 text-orange-900 border-orange-300',
          accentText: 'text-orange-600',
          indicatorBorder: 'border-orange-200',
          barGradient: 'from-orange-400 to-amber-600',
          cardBorder: 'border-orange-200',
          softBg: 'bg-orange-50/60',
          dot: '🟠',
        };
      case 'Moderate':
        return {
          pillClass: 'bg-amber-500 text-white',
          badgeBg: 'bg-amber-100 text-amber-900 border-amber-300',
          accentText: 'text-amber-600',
          indicatorBorder: 'border-amber-200',
          barGradient: 'from-amber-400 to-yellow-500',
          cardBorder: 'border-amber-200',
          softBg: 'bg-amber-50/60',
          dot: '🟡',
        };
      default:
        return {
          pillClass: 'bg-emerald-600 text-white',
          badgeBg: 'bg-emerald-100 text-emerald-900 border-emerald-300',
          accentText: 'text-emerald-700',
          indicatorBorder: 'border-emerald-200',
          barGradient: 'from-emerald-400 to-teal-500',
          cardBorder: 'border-emerald-200',
          softBg: 'bg-emerald-50/60',
          dot: '🟢',
        };
    }
  };

  const theme = getRiskCardTheme(analysis.riskLevel);

  // Helper for factor rating badges
  const getFactorBadge = (rating: string) => {
    switch (rating) {
      case 'Extreme':
      case 'Very High':
      case 'Intense':
      case 'Long':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'High':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Moderate':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      default:
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 pb-20 sm:pb-12">
      {/* 1. EXACT LOCATION HEADER & ACTIONS */}
      <div className="bg-white rounded-2xl border border-[#DCE6F2] p-4 sm:p-5 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 shrink-0 mt-0.5">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-bold text-[#172033] tracking-tight">
                  {location.locality || location.locationName}
                </h2>
                {location.source === 'gps' ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Live GPS Location
                  </span>
                ) : location.source === 'map' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                    Selected on Map
                  </span>
                ) : location.source === 'search' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200">
                    Search Location
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                    Saved Location
                  </span>
                )}
              </div>
              
              <div className="text-xs text-[#64748B] flex items-center gap-2 mt-1 flex-wrap">
                <span className="font-medium text-[#475569]">
                  {location.district && `${location.district}, `}
                  {location.state && `${location.state}, `}
                  {location.country || 'India'}
                </span>
                <span>•</span>
                <span>Updated {formatUpdateTime(current.updatedAt)}</span>
                <span>•</span>
                <span className="font-mono text-[#64748B]">
                  Lat: {location.latitude.toFixed(5)}°, Lon: {location.longitude.toFixed(5)}°
                </span>
              </div>
            </div>
          </div>

          {/* Location Actions: GPS & Change */}
          <div className="flex items-center gap-2 shrink-0 self-start sm:self-center flex-wrap">
            {onRequestGps && (
              <button
                onClick={onRequestGps}
                className={`py-2 px-3.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs ${
                  location.source === 'gps'
                    ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
                title="Detect exact live GPS coordinates from your device"
              >
                <LocateFixed className="w-3.5 h-3.5" />
                <span>{location.source === 'gps' ? 'Refresh GPS' : 'Use My Current Location'}</span>
              </button>
            )}

            <button
              onClick={onChangeLocation}
              className="py-2 px-3.5 rounded-xl bg-white hover:bg-slate-50 text-[#172033] border border-[#DCE6F2] text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <MapPin className="w-3.5 h-3.5 text-[#64748B]" />
              <span>Change Location</span>
            </button>

            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="p-2 rounded-xl bg-white hover:bg-slate-50 text-[#64748B] hover:text-blue-600 border border-[#DCE6F2] transition-all cursor-pointer shadow-2xs disabled:opacity-50"
              title="Refresh weather data"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-blue-600' : ''}`} />
            </button>

            <button
              onClick={handleBookmarkClick}
              className={`p-2 rounded-xl border transition-all cursor-pointer shadow-2xs ${
                isBookmarked || bookmarkSaved
                  ? 'bg-blue-50 border-blue-200 text-blue-600'
                  : 'bg-white hover:bg-slate-50 border-[#DCE6F2] text-[#64748B]'
              }`}
              title="Bookmark this place"
            >
              {isBookmarked || bookmarkSaved ? (
                <BookmarkCheck className="w-4 h-4" />
              ) : (
                <Bookmark className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Current GPS Location & Verification Section */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 bg-slate-50/80 rounded-xl p-3.5 text-xs text-[#475569] space-y-2.5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#172033] text-[11px] uppercase tracking-wider bg-white px-2 py-0.5 rounded-md border border-slate-200">
                Current GPS Location
              </span>
              <span className="text-emerald-700 font-semibold text-[11px] flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Live Single Source of Truth
              </span>
            </div>
            <span className="text-[11px] text-[#64748B] font-mono">
              API Query: lat={location.latitude.toFixed(5)}&lon={location.longitude.toFixed(5)}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 pt-1 font-mono text-[11px]">
            <div className="bg-white p-2 rounded-lg border border-slate-200">
              <span className="text-slate-400 block text-[10px] uppercase font-sans font-semibold">Latitude</span>
              <span className="font-bold text-blue-700 block truncate">{location.latitude.toFixed(5)}°</span>
            </div>
            <div className="bg-white p-2 rounded-lg border border-slate-200">
              <span className="text-slate-400 block text-[10px] uppercase font-sans font-semibold">Longitude</span>
              <span className="font-bold text-blue-700 block truncate">{location.longitude.toFixed(5)}°</span>
            </div>
            <div className="bg-white p-2 rounded-lg border border-slate-200">
              <span className="text-slate-400 block text-[10px] uppercase font-sans font-semibold">GPS Accuracy</span>
              <span className="font-semibold text-slate-800 block truncate">
                {location.accuracy ? `${Math.round(location.accuracy)} meters` : location.source === 'gps' ? 'High Accuracy' : 'N/A (Manual)'}
              </span>
            </div>
            <div className="bg-white p-2 rounded-lg border border-slate-200">
              <span className="text-slate-400 block text-[10px] uppercase font-sans font-semibold">Location Source</span>
              <span className="font-semibold text-slate-800 block truncate">
                {location.source === 'gps'
                  ? '🟢 GPS'
                  : location.source === 'map'
                  ? '🗺️ Selected on Map'
                  : location.source === 'search'
                  ? '🔍 Search Location'
                  : '📌 Saved Location'}
              </span>
            </div>
            <div className="bg-white p-2 rounded-lg border border-slate-200 col-span-2 sm:col-span-1">
              <span className="text-slate-400 block text-[10px] uppercase font-sans font-semibold">Locality / Place</span>
              <span className="font-semibold text-slate-800 block truncate">{location.locality || location.locationName}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. THE MAIN QUESTION & BRAND MOTTO */}
      <div className="text-center sm:text-left space-y-1.5 px-1">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold mb-1">
          <Shield className="w-3.5 h-3.5 text-blue-600" />
          <span>KNOW THE HEAT. STAY SAFE.</span>
          <span className="text-blue-400">•</span>
          <span className="font-normal text-blue-700">Know what the weather means for your body.</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#172033] tracking-tight">
          How is the heat affecting you right now?
        </h1>
        <p className="text-sm text-[#64748B]">
          Based on the real environmental conditions at your exact location.
        </p>
      </div>

      {/* 3. PRIMARY RESULT: HEAT RISK SCORE */}
      <div
        id="heat-risk-primary-card"
        className={`bg-white rounded-3xl border ${theme.cardBorder} p-6 sm:p-8 shadow-xs relative overflow-hidden transition-all`}
      >
        {/* Subtle Background Tint */}
        <div className={`absolute top-0 right-0 w-80 h-80 rounded-full ${theme.softBg} blur-3xl -z-0 pointer-events-none`} />

        <div className="relative z-10 space-y-6">
          {/* Card Top Label & Risk Level Badge */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-[#64748B] tracking-wider uppercase">
                Primary Human Thermal Metric
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#172033]">
                HEAT RISK SCORE
              </h2>
            </div>

            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl border font-bold text-sm sm:text-base tracking-wide ${theme.badgeBg}`}>
              <span className="text-lg">{theme.dot}</span>
              <span>{analysis.riskLevel.toUpperCase()} RISK</span>
            </div>
          </div>

          {/* Big Score Display + Visual Gauge Bar */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Score Number */}
            <div className="md:col-span-4 flex items-baseline gap-2">
              <span className="text-6xl sm:text-7xl font-extrabold text-[#172033] tracking-tight">
                {analysis.riskScore}
              </span>
              <span className="text-2xl sm:text-3xl font-bold text-[#94A3B8]">
                / 100
              </span>
            </div>

            {/* Visual Gauge Bar (0 to 100 scale) */}
            <div className="md:col-span-8 space-y-2">
              <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden p-0.5 border border-[#DCE6F2] relative">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${theme.barGradient} transition-all duration-700`}
                  style={{ width: `${Math.max(5, Math.min(100, analysis.riskScore))}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] font-semibold text-[#64748B] px-0.5">
                <span>0 (Low)</span>
                <span>25 (Moderate)</span>
                <span>50 (High)</span>
                <span>75 (Very High)</span>
                <span>100 (Extreme)</span>
              </div>
            </div>
          </div>

          {/* Plain English Explanation */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] border border-[#DCE6F2]">
            <p className="text-sm sm:text-base font-medium text-[#172033] leading-relaxed">
              {analysis.shortSummary}
            </p>
          </div>

          {/* Direct Key Callouts: Worst Time & Heat Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {/* Worst Time Today */}
            <div className="p-4 rounded-2xl bg-white border border-[#DCE6F2] flex items-start gap-3.5 shadow-2xs">
              <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[#64748B] uppercase tracking-wide">
                  Worst Time Today
                </div>
                <div className="text-base sm:text-lg font-bold text-[#172033] mt-0.5">
                  {analysis.worstPeriod}
                </div>
                <div className="text-xs text-[#64748B] mt-0.5">
                  Highest heat stress is expected during this period.
                </div>
              </div>
            </div>

            {/* Heat Duration */}
            <div className="p-4 rounded-2xl bg-white border border-[#DCE6F2] flex items-start gap-3.5 shadow-2xs">
              <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 shrink-0">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[#64748B] uppercase tracking-wide">
                  Heat Duration
                </div>
                <div className="text-base sm:text-lg font-bold text-[#172033] mt-0.5">
                  About {analysis.heatDurationHours} hours
                </div>
                <div className="text-xs text-[#64748B] mt-0.5">
                  Continuous daylight elevated thermal load.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. SECTION: WHY? (Contributing Factors Breakdown) */}
      <div className="bg-white rounded-3xl border border-[#DCE6F2] p-6 sm:p-8 shadow-2xs space-y-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#172033] tracking-tight">
            WHY?
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
            The physical environmental factors contributing to your heat risk right now:
          </p>
        </div>

        {/* 5 Factors Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {/* 1. Temperature */}
          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#DCE6F2] flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#64748B]">Temperature</span>
              <Thermometer className="w-4 h-4 text-[#64748B]" />
            </div>
            <div>
              <div className="text-xl font-bold text-[#172033]">
                {convertTemp(current.temperature)}°{tempUnit}
              </div>
              <div className="text-[11px] text-[#64748B]">
                Feels {convertTemp(current.apparentTemperature)}°{tempUnit}
              </div>
            </div>
            <div className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold border self-start ${getFactorBadge(analysis.factors.temperature.rating)}`}>
              {analysis.factors.temperature.rating}
            </div>
          </div>

          {/* 2. Humidity */}
          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#DCE6F2] flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#64748B]">Humidity</span>
              <Droplets className="w-4 h-4 text-blue-500" />
            </div>
            <div>
              <div className="text-xl font-bold text-[#172033]">
                {current.relativeHumidity}%
              </div>
              <div className="text-[11px] text-[#64748B]">
                Relative moisture
              </div>
            </div>
            <div className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold border self-start ${getFactorBadge(analysis.factors.humidity.rating)}`}>
              {analysis.factors.humidity.rating}
            </div>
          </div>

          {/* 3. Sunlight / Solar */}
          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#DCE6F2] flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#64748B]">Sunlight</span>
              <Sun className="w-4 h-4 text-amber-500" />
            </div>
            <div>
              <div className="text-xl font-bold text-[#172033]">
                {analysis.factors.sunExposure.valueDisplay}
              </div>
              <div className="text-[11px] text-[#64748B]">
                {current.isDay ? 'Radiant solar heat' : 'Night conditions'}
              </div>
            </div>
            <div className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold border self-start ${getFactorBadge(analysis.factors.sunExposure.rating)}`}>
              {analysis.factors.sunExposure.rating}
            </div>
          </div>

          {/* 4. Wind */}
          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#DCE6F2] flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#64748B]">Wind</span>
              <Wind className="w-4 h-4 text-teal-600" />
            </div>
            <div>
              <div className="text-xl font-bold text-[#172033]">
                {current.windSpeed} km/h
              </div>
              <div className="text-[11px] text-[#64748B]">
                Air circulation
              </div>
            </div>
            <div className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold border self-start ${getFactorBadge(analysis.factors.wind.rating)}`}>
              {analysis.factors.wind.rating}
            </div>
          </div>

          {/* 5. Duration */}
          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#DCE6F2] flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#64748B]">Duration</span>
              <Clock className="w-4 h-4 text-purple-600" />
            </div>
            <div>
              <div className="text-xl font-bold text-[#172033]">
                ~{analysis.heatDurationHours}h
              </div>
              <div className="text-[11px] text-[#64748B]">
                Peak heat window
              </div>
            </div>
            <div className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold border self-start ${getFactorBadge(analysis.factors.duration.rating)}`}>
              {analysis.factors.duration.rating}
            </div>
          </div>
        </div>

        {/* Plain English Summary Box */}
        <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-blue-900 font-medium leading-relaxed">
            {analysis.factors.summaryExplanation}
          </p>
        </div>
      </div>

      {/* 5. SECTION: WHAT SHOULD YOU DO? */}
      <div className="bg-white rounded-3xl border border-[#DCE6F2] p-6 sm:p-8 shadow-2xs space-y-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#172033] tracking-tight">
            WHAT SHOULD YOU DO?
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
            Practical recommendations based on actual {analysis.riskLevel} heat conditions:
          </p>
        </div>

        {/* Clear Action Recommendations */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#DCE6F2] flex items-start gap-3.5">
            <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 font-bold flex items-center justify-center shrink-0 text-sm">
              1
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#172033]">
                Limit prolonged outdoor activity between {analysis.worstPeriod}
              </h4>
              <p className="text-xs text-[#64748B] mt-1">
                Peak sunlight and ambient thermal radiation will place severe strain on your cardiovascular system.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#DCE6F2] flex items-start gap-3.5">
            <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 text-sm">
              2
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#172033]">
                Drink water regularly before feeling thirsty
              </h4>
              <p className="text-xs text-[#64748B] mt-1">
                Aim for 250–300 ml of water every 30 minutes. Add lemon, coconut water, or ORS electrolytes if sweating heavily.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#DCE6F2] flex items-start gap-3.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center shrink-0 text-sm">
              3
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#172033]">
                Take breaks in a cool or shaded place
              </h4>
              <p className="text-xs text-[#64748B] mt-1">
                Rest in shaded or ventilated indoor areas every 45–60 minutes during physical labor or errands.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#DCE6F2] flex items-start gap-3.5">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 font-bold flex items-center justify-center shrink-0 text-sm">
              4
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#172033]">
                Outdoor activity is safer before 10 AM or after 5 PM
              </h4>
              <p className="text-xs text-[#64748B] mt-1">
                Schedule morning walks, heavy labor, farm shifts, and construction before intense midday solar exposure.
              </p>
            </div>
          </div>
        </div>

        {/* Quick action button to plan the day */}
        {onNavigateToPlan && (
          <div className="pt-2 flex justify-end">
            <button
              onClick={onNavigateToPlan}
              className="py-2.5 px-4 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>View Your Safe Activity Schedule</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* 6. SECTION: WILL YOUR BODY GET A BREAK TONIGHT? */}
      <div className="bg-white rounded-3xl border border-[#DCE6F2] p-6 sm:p-8 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#172033] tracking-tight">
              WILL YOUR BODY GET A BREAK TONIGHT?
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
              Nighttime temperature determines whether your heart and body can dissipate accumulated heat stress.
            </p>
          </div>

          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-xs font-bold ${
              analysis.nightRecovery.status === 'Good'
                ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                : analysis.nightRecovery.status === 'Limited'
                ? 'bg-amber-100 text-amber-800 border-amber-300'
                : 'bg-rose-100 text-rose-800 border-rose-300'
            }`}
          >
            <Moon className="w-4 h-4" />
            <span>{analysis.nightRecovery.status} Recovery</span>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] border border-[#DCE6F2] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-[#64748B]">
              Expected Overnight Low
            </div>
            <div className="text-2xl font-bold text-[#172033]">
              {convertTemp(analysis.nightRecovery.nightMinTemp)}°{tempUnit}
              <span className="text-xs font-normal text-[#64748B] ml-2">
                (Feels {convertTemp(analysis.nightRecovery.nightMinApparentTemp)}°{tempUnit})
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed pt-1">
              {analysis.nightRecovery.explanation}
            </p>
          </div>
        </div>
      </div>

      {/* 7. SECTION: WHAT ABOUT THE NEXT 5 DAYS? */}
      <div className="bg-white rounded-3xl border border-[#DCE6F2] p-6 sm:p-8 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#172033] tracking-tight">
              WHAT ABOUT THE NEXT 5 DAYS?
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
              Multi-day outlook: {analysis.cumulativeHeat.headline} ({analysis.cumulativeHeat.status})
            </p>
          </div>

          <button
            onClick={onNavigateToForecast}
            className="py-2 px-3.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold border border-blue-200 transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-center"
          >
            <span>Full Hourly Outlook</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 5 Day Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {analysis.next5Days.map((day, idx) => (
            <div
              key={day.date}
              className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#DCE6F2] flex flex-col justify-between space-y-3 hover:border-blue-300 transition-all"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#172033]">
                    {idx === 0 ? 'Today' : day.dayName}
                  </span>
                  {renderWeatherIcon(day.weatherCode, true, 'w-4 h-4')}
                </div>
                <div className="text-[11px] text-[#64748B] mt-0.5">
                  {new Date(day.date).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                </div>
              </div>

              {/* Day Risk Badge */}
              <div className={`px-2 py-1 rounded-lg text-xs font-bold text-center border ${day.badgeClass}`}>
                {day.riskLevel} Risk
              </div>

              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-[#172033]">
                  <span className="text-[#64748B]">Max / Min</span>
                  <span className="font-bold">
                    {convertTemp(day.temperatureMax)}° / {convertTemp(day.temperatureMin)}°
                  </span>
                </div>
                <div className="flex justify-between text-[#172033]">
                  <span className="text-[#64748B]">Worst Window</span>
                  <span className="font-semibold">{day.worstTime}</span>
                </div>
                <div className="flex justify-between text-[#172033]">
                  <span className="text-[#64748B]">Duration</span>
                  <span className="font-semibold">~{day.durationHours}h</span>
                </div>
              </div>

              <div className="text-[11px] text-[#475569] bg-white p-2 rounded-xl border border-[#DCE6F2] leading-tight">
                {day.simpleAdvice}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 8. THE CORE DIFFERENCE: WEATHER APP vs HEATSHIELD AI */}
      <div className="bg-gradient-to-br from-[#1E293B] to-[#0F172A] text-white rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-blue-600 text-white">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold tracking-tight">
              The HeatShield AI Difference
            </h3>
            <p className="text-xs text-slate-400">
              Weather is the raw input. Human heat impact is the product.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Normal Weather App */}
          <div className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-2">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              A Normal Weather App Says
            </div>
            <div className="text-base font-semibold text-slate-200 pt-1">
              "{convertTemp(current.temperature)}°C, Humidity {current.relativeHumidity}%, Wind {current.windSpeed} km/h"
            </div>
            <p className="text-xs text-slate-400 leading-relaxed pt-1">
              Raw meteorological numbers that don't explain biological heat strain or when it is dangerous for you.
            </p>
          </div>

          {/* HeatShield AI */}
          <div className="p-5 rounded-2xl bg-blue-950/80 border border-blue-500/40 space-y-2 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-blue-300 uppercase tracking-wider">
                HeatShield AI Tells You
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-600 text-white uppercase">
                Validated ML
              </span>
            </div>

            <div className="space-y-1.5 pt-1 text-xs sm:text-sm text-blue-100">
              <div className="font-bold text-amber-300">
                • CURRENT HEAT RISK: {analysis.riskLevel.toUpperCase()} — {analysis.riskScore}/100
              </div>
              <div>
                • <strong className="text-white">Worst Time:</strong> {analysis.worstPeriod} (~{analysis.heatDurationHours} hours)
              </div>
              <div>
                • <strong className="text-white">Why:</strong> {analysis.factors.summaryExplanation}
              </div>
              <div>
                • <strong className="text-white">What This Means:</strong> {analysis.shortSummary}
              </div>
              <div>
                • <strong className="text-white">What To Do:</strong> Limit prolonged outdoor exposure during peak period.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 9. TRANSPARENT SCIENTIFIC & ML DATA VERIFICATION (Expandable) */}
      <div className="bg-white rounded-3xl border border-[#DCE6F2] p-5 sm:p-6 shadow-2xs">
        <button
          onClick={() => setShowScientificDetails(!showScientificDetails)}
          className="w-full flex items-center justify-between text-left cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-100 group-hover:bg-blue-50 text-[#64748B] group-hover:text-blue-600 transition-colors">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#172033] group-hover:text-blue-700 transition-colors">
                View Scientific Indices & Machine Learning Validation
              </h4>
              <p className="text-xs text-[#64748B]">
                COST 730 UTCI, ISO 7243 WBGT, NOAA Rothfusz Heat Index & Tetens Vapor Pressure
              </p>
            </div>
          </div>
          {showScientificDetails ? (
            <ChevronUp className="w-5 h-5 text-[#64748B]" />
          ) : (
            <ChevronDown className="w-5 h-5 text-[#64748B]" />
          )}
        </button>

        {showScientificDetails && (
          <div className="mt-5 pt-5 border-t border-[#DCE6F2] space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#DCE6F2]">
                <div className="text-[11px] font-semibold text-[#64748B]">UTCI Equivalent</div>
                <div className="text-lg font-bold text-[#172033] mt-0.5">
                  {analysis.scientificDetails.utciC}°C
                </div>
                <div className="text-[10px] text-[#64748B]">
                  {analysis.scientificDetails.utciStressCategory}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#DCE6F2]">
                <div className="text-[11px] font-semibold text-[#64748B]">Outdoor WBGT</div>
                <div className="text-lg font-bold text-[#172033] mt-0.5">
                  {analysis.scientificDetails.wbgtC}°C
                </div>
                <div className="text-[10px] text-[#64748B]">
                  ISO 7243 Work Standard
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#DCE6F2]">
                <div className="text-[11px] font-semibold text-[#64748B]">NOAA Heat Index</div>
                <div className="text-lg font-bold text-[#172033] mt-0.5">
                  {analysis.scientificDetails.heatIndexC}°C
                </div>
                <div className="text-[10px] text-[#64748B]">
                  Rothfusz Multi-order
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#DCE6F2]">
                <div className="text-[11px] font-semibold text-[#64748B]">Vapor Pressure</div>
                <div className="text-lg font-bold text-[#172033] mt-0.5">
                  {analysis.scientificDetails.vaporPressureKPa} kPa
                </div>
                <div className="text-[10px] text-[#64748B]">
                  Tetens Equation
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-[#64748B] pt-2">
              <span>Data Engine: {analysis.scientificDetails.source}</span>
              {onOpenDataScience && (
                <button
                  onClick={onOpenDataScience}
                  className="text-blue-600 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Open Full Methodology Documentation</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
