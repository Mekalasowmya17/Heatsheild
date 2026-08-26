/**
 * HeatShield AI - Human Heat-Health Home Screen
 * Core Philosophy: "WEATHER IS THE INPUT. HUMAN HEALTH IMPACT IS THE PRODUCT."
 * 
 * Target User: General Public
 * Visual Style: Clean Light Blue + White (#2563EB, #EFF6FF, #F7FAFC, #FFFFFF, #172033)
 * Typography: Inter, 600 weight for headings (no 700/800), relaxed body, clear hierarchy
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
  onNavigateToForecast: () => void;
  onNavigateToMap: () => void;
  onSaveLocationBookmark?: (location: UserLocation) => void;
  isBookmarked?: boolean;
  onOpenDataScience?: () => void;
}

export const HumanHeatHomeView: React.FC<HumanHeatHomeViewProps> = ({
  weatherData,
  isLoading,
  isRefreshing,
  error,
  onRefresh,
  onChangeLocation,
  onNavigateToForecast,
  onNavigateToMap,
  onSaveLocationBookmark,
  isBookmarked = false,
  onOpenDataScience,
}) => {
  const [bookmarkSaved, setBookmarkSaved] = useState(false);
  const [showScientificDetails, setShowScientificDetails] = useState(false);
  const [expandedFactor, setExpandedFactor] = useState<string | null>(null);
  const [selectedTimelineHour, setSelectedTimelineHour] = useState<number | null>(null);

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
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center">
            <Flame className="w-6 h-6 text-blue-600 animate-pulse" />
          </div>
          <RefreshCw className="w-4 h-4 text-blue-500 animate-spin absolute -top-1 -right-1" />
        </div>
        <div className="space-y-1">
          <h3 className="font-semibold text-[#172033] text-base">Calculating human heat stress...</h3>
          <p className="text-xs text-[#64748B] max-w-sm">
            Retrieving real Open-Meteo measurements and processing physiological thermal strain.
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
          <h3 className="font-semibold text-[#172033] text-base">Weather information is temporarily unavailable</h3>
          <p className="text-xs text-[#64748B] mt-1">Please check your internet connection or select a different location.</p>
        </div>
        <div className="pt-2 flex gap-3 justify-center">
          <button
            onClick={onRefresh}
            className="py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer shadow-xs"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
          <button
            onClick={onChangeLocation}
            className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all cursor-pointer"
          >
            Change Location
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
          pillClass: 'bg-purple-600 text-white',
          accentText: 'text-purple-700',
          indicatorBorder: 'border-purple-200',
          softBg: 'bg-purple-50/50',
          dot: '🟣',
        };
      case 'Very High':
        return {
          pillClass: 'bg-rose-600 text-white',
          accentText: 'text-rose-600',
          indicatorBorder: 'border-rose-200',
          softBg: 'bg-rose-50/50',
          dot: '🔴',
        };
      case 'High':
        return {
          pillClass: 'bg-orange-500 text-white',
          accentText: 'text-orange-600',
          indicatorBorder: 'border-orange-200',
          softBg: 'bg-orange-50/50',
          dot: '🟠',
        };
      case 'Moderate':
        return {
          pillClass: 'bg-amber-500 text-white',
          accentText: 'text-amber-600',
          indicatorBorder: 'border-amber-200',
          softBg: 'bg-amber-50/50',
          dot: '🟡',
        };
      default:
        return {
          pillClass: 'bg-emerald-600 text-white',
          accentText: 'text-emerald-700',
          indicatorBorder: 'border-emerald-200',
          softBg: 'bg-emerald-50/50',
          dot: '🟢',
        };
    }
  };

  const theme = getRiskCardTheme(analysis.riskLevel);

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      {/* 1. Header with Location Badge & Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-white border border-[#DCE6F2] shadow-2xs text-blue-600">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-semibold text-[#172033]">
                {location.locationName}
              </h2>
              {location.state && (
                <span className="text-xs text-[#64748B] font-normal">
                  {location.state}
                </span>
              )}
            </div>
            <div className="text-xs text-[#64748B] font-normal flex items-center gap-1.5 mt-0.5">
              {location.source === 'gps' ? (
                <span className="text-blue-600 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Live GPS
                </span>
              ) : (
                <span>Selected Location</span>
              )}
              <span>•</span>
              <span>Updated {formatUpdateTime(current.updatedAt)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onSaveLocationBookmark && (
            <button
              onClick={handleBookmarkClick}
              title="Save to My Places"
              className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                isBookmarked || bookmarkSaved
                  ? 'bg-blue-50 border-blue-300 text-blue-700'
                  : 'bg-white border-[#DCE6F2] text-slate-700 hover:bg-slate-50'
              }`}
            >
              {isBookmarked || bookmarkSaved ? (
                <>
                  <BookmarkCheck className="w-4 h-4 text-blue-600" />
                  <span className="hidden sm:inline">Saved</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4 text-[#64748B]" />
                  <span className="hidden sm:inline">Save</span>
                </>
              )}
            </button>
          )}

          <button
            onClick={onChangeLocation}
            className="py-1.5 px-3 rounded-xl bg-white hover:bg-slate-50 border border-[#DCE6F2] text-[#172033] font-medium text-xs shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5 text-blue-600" />
            <span>Change</span>
          </button>
        </div>
      </div>

      {/* 2. Main Question with Strict Typographic Hierarchy */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-[32px] font-semibold text-[#172033] tracking-tight leading-tight">
          How is the heat affecting you today?
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] font-normal leading-relaxed">
          Personalized human heat-stress intelligence calculated from real meteorological measurements.
        </p>
      </div>

      {/* 3. Section A: Today's Heat Risk Card */}
      <div className="bg-white rounded-3xl border border-[#DCE6F2] p-5 sm:p-7 shadow-xs space-y-5">
        {/* Top Header inside Card */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE6F2] pb-4">
          <div className="flex items-center gap-3">
            <div className={`px-2.5 py-1 rounded-xl text-xs font-semibold ${theme.pillClass}`}>
              {analysis.riskLevel} Risk
            </div>
            <div>
              <span className="text-[11px] font-medium uppercase tracking-wider text-[#64748B] block">
                Today's Heat Assessment
              </span>
              <span className={`text-lg sm:text-xl font-semibold ${theme.accentText}`}>
                {analysis.headline}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-[#EFF6FF] px-3 py-1.5 rounded-2xl border border-blue-100">
            {renderWeatherIcon(current.weatherCode, current.isDay, 'w-5 h-5')}
            <div className="text-right">
              <div className="text-sm font-semibold text-[#172033]">
                {Math.round(current.temperature)}°C
              </div>
              <div className="text-[11px] font-normal text-[#64748B]">
                Feels {Math.round(current.apparentTemperature)}°C
              </div>
            </div>
          </div>
        </div>

        {/* Short Summary Description */}
        <p className="text-sm sm:text-base font-normal text-slate-700 leading-relaxed">
          {analysis.shortSummary}
        </p>

        {/* Key Time & Duration Metrics (Worst period & Heat duration) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="bg-[#F7FAFC] rounded-2xl p-4 border border-[#DCE6F2] space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#64748B]">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>Worst Period Today</span>
            </div>
            <div className="text-xl sm:text-2xl font-semibold text-[#172033]">
              {analysis.worstPeriod}
            </div>
            <p className="text-xs text-[#64748B] font-normal">
              Peak solar heat load and maximum physiological strain.
            </p>
          </div>

          <div className="bg-[#F7FAFC] rounded-2xl p-4 border border-[#DCE6F2] space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#64748B]">
              <Activity className="w-4 h-4 text-blue-600" />
              <span>Heat Duration</span>
            </div>
            <div className="text-xl sm:text-2xl font-semibold text-[#172033]">
              ~{analysis.heatDurationHours} hours
            </div>
            <p className="text-xs text-[#64748B] font-normal">
              Elevated thermal stress expected during daylight hours.
            </p>
          </div>
        </div>
      </div>

      {/* Difference from Standard Weather Apps */}
      <div className="bg-[#172033] text-white rounded-3xl p-5 sm:p-6 shadow-xs space-y-3.5">
        <div className="flex items-center justify-between border-b border-slate-700 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Why Standard Weather Apps Miss Heat Health
            </span>
          </div>
          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-blue-950 text-blue-300 font-medium border border-blue-800">
            Thermal Biophysics
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
          <div className="bg-slate-800/80 rounded-2xl p-3.5 border border-slate-700/60 space-y-1">
            <div className="text-xs font-normal text-slate-400">Regular Weather App</div>
            <div className="text-base font-semibold text-slate-200">
              {Math.round(current.temperature)}°C • {current.weatherDescription}
            </div>
            <p className="text-xs text-slate-400 font-normal">
              Only tells you the thermometer number in the shade.
            </p>
          </div>

          <div className="bg-blue-950/80 rounded-2xl p-3.5 border border-blue-700/50 space-y-1">
            <div className="text-xs font-semibold text-blue-300">HeatShield AI Assessment</div>
            <div className="text-base font-semibold text-white flex items-center gap-1.5">
              <span>{analysis.dotColor}</span>
              <span>{analysis.riskLevel} Heat Stress</span>
            </div>
            <p className="text-xs text-blue-200 font-normal">
              Models sweat evaporation barriers, direct sunlight, wind, and body strain.
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed font-normal">
          A thermometer reading alone does not reflect the heat your body actually absorbs. HeatShield AI models sweat evaporation limits, solar radiant heat, and cardiovascular load so you know your true danger.
        </p>
      </div>

      {/* 4. Section B: Why is the heat risky? (5 Physical Factors) */}
      <div className="bg-white rounded-3xl border border-[#DCE6F2] p-5 sm:p-7 shadow-xs space-y-4">
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-[#172033] tracking-tight flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-600" />
            <span>Why is the heat risky right now?</span>
          </h3>
          <p className="text-xs text-[#64748B] font-normal mt-0.5">
            The biological impact of heat is determined by 5 physical factors:
          </p>
        </div>

        {/* 5 Factors Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {/* Factor 1: Temperature */}
          <div
            onClick={() => setExpandedFactor(expandedFactor === 'temp' ? null : 'temp')}
            className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
              expandedFactor === 'temp'
                ? 'bg-blue-50 border-blue-300'
                : 'bg-[#F7FAFC] border-[#DCE6F2] hover:bg-slate-100/80'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700">Air Heat</span>
              <Thermometer className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-lg font-semibold text-[#172033] mt-1">
              {analysis.factors.temperature.valueDisplay}
            </div>
            <div className="text-xs font-medium text-blue-700 mt-0.5">
              {analysis.factors.temperature.rating} thermal load
            </div>
          </div>

          {/* Factor 2: Humidity */}
          <div
            onClick={() => setExpandedFactor(expandedFactor === 'humidity' ? null : 'humidity')}
            className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
              expandedFactor === 'humidity'
                ? 'bg-blue-50 border-blue-300'
                : 'bg-[#F7FAFC] border-[#DCE6F2] hover:bg-slate-100/80'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700">Humidity</span>
              <Droplets className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-lg font-semibold text-[#172033] mt-1">
              {analysis.factors.humidity.valueDisplay}
            </div>
            <div className="text-xs font-medium text-blue-700 mt-0.5">
              {analysis.factors.humidity.rating} moisture
            </div>
          </div>

          {/* Factor 3: Sunlight */}
          <div
            onClick={() => setExpandedFactor(expandedFactor === 'sun' ? null : 'sun')}
            className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
              expandedFactor === 'sun'
                ? 'bg-amber-50 border-amber-300'
                : 'bg-[#F7FAFC] border-[#DCE6F2] hover:bg-slate-100/80'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700">Sunlight</span>
              <Sun className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-lg font-semibold text-[#172033] mt-1">
              {analysis.factors.sunExposure.valueDisplay}
            </div>
            <div className="text-xs font-medium text-amber-700 mt-0.5">
              {analysis.factors.sunExposure.rating} radiation
            </div>
          </div>

          {/* Factor 4: Wind */}
          <div
            onClick={() => setExpandedFactor(expandedFactor === 'wind' ? null : 'wind')}
            className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
              expandedFactor === 'wind'
                ? 'bg-teal-50 border-teal-300'
                : 'bg-[#F7FAFC] border-[#DCE6F2] hover:bg-slate-100/80'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700">Breeze</span>
              <Wind className="w-4 h-4 text-teal-600" />
            </div>
            <div className="text-lg font-semibold text-[#172033] mt-1">
              {analysis.factors.wind.valueDisplay}
            </div>
            <div className="text-xs font-medium text-teal-700 mt-0.5">
              {analysis.factors.wind.rating} cooling
            </div>
          </div>

          {/* Factor 5: Heat Duration */}
          <div
            onClick={() => setExpandedFactor(expandedFactor === 'duration' ? null : 'duration')}
            className={`p-3.5 rounded-2xl border col-span-2 sm:col-span-1 transition-all cursor-pointer ${
              expandedFactor === 'duration'
                ? 'bg-purple-50 border-purple-300'
                : 'bg-[#F7FAFC] border-[#DCE6F2] hover:bg-slate-100/80'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700">Duration</span>
              <Clock className="w-4 h-4 text-purple-600" />
            </div>
            <div className="text-lg font-semibold text-[#172033] mt-1">
              {analysis.factors.duration.valueDisplay}
            </div>
            <div className="text-xs font-medium text-purple-700 mt-0.5">
              {analysis.factors.duration.rating} exposure
            </div>
          </div>
        </div>

        {/* Clear Explanation Box */}
        <div className="bg-[#EFF6FF] border border-blue-100 rounded-2xl p-4 text-xs text-slate-700 leading-relaxed">
          <p className="font-normal">
            <strong className="font-semibold text-blue-900">How this works:</strong> {analysis.factors.summaryExplanation}
          </p>
        </div>
      </div>

      {/* 5. Section C: When will it be worst? (Hourly Heat Risk Timeline) */}
      <div className="bg-white rounded-3xl border border-[#DCE6F2] p-5 sm:p-7 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-[#172033] tracking-tight flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>When will it be worst?</span>
            </h3>
            <p className="text-xs text-[#64748B] font-normal mt-0.5">
              Hourly heat risk timeline showing peak hazard periods and safer windows.
            </p>
          </div>
          <button
            onClick={onNavigateToForecast}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
          >
            <span>Full 24-hr view</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Scrollable Timeline */}
        <div className="overflow-x-auto pb-2 scrollbar-thin">
          <div className="flex gap-2 min-w-[580px]">
            {analysis.hourlyTimeline.slice(0, 12).map((item, idx) => (
              <div
                key={item.time}
                onClick={() => setSelectedTimelineHour(idx)}
                className={`flex-1 p-2.5 rounded-2xl border text-center space-y-1 transition-all cursor-pointer ${
                  item.isWorstPeriod
                    ? 'bg-rose-50 border-rose-300 ring-2 ring-rose-500/20'
                    : selectedTimelineHour === idx
                    ? 'bg-blue-50 border-blue-300'
                    : 'bg-[#F7FAFC] border-[#DCE6F2] hover:bg-slate-100/70'
                }`}
              >
                <div className="text-[11px] font-medium text-[#64748B]">
                  {item.displayTime}
                </div>
                <div className="text-lg my-0.5">{item.dotColor}</div>
                <div className="text-sm font-semibold text-[#172033]">
                  {Math.round(item.temperature)}°
                </div>
                <div className="text-[11px] font-normal text-[#64748B]">
                  Feels {Math.round(item.apparentTemperature)}°
                </div>
                <div className="text-[10px] px-1 py-0.5 rounded font-medium uppercase truncate text-slate-600">
                  {item.riskLevel}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline Key */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#DCE6F2] text-xs text-[#64748B]">
          <div className="flex items-center gap-2.5 flex-wrap font-normal">
            <span>🟢 Low</span>
            <span>🟡 Moderate</span>
            <span>🟠 High</span>
            <span>🔴 Very High</span>
            <span>🟣 Extreme</span>
          </div>
          <span className="text-xs text-blue-700 font-semibold">
            Worst window: {analysis.worstPeriod}
          </span>
        </div>
      </div>

      {/* 6. Section D: What should I do? */}
      <div className="bg-white rounded-3xl border border-[#DCE6F2] p-5 sm:p-7 shadow-xs space-y-4">
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-[#172033] tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>What should I do?</span>
          </h3>
          <p className="text-xs text-[#64748B] font-normal mt-0.5">
            Key actions based on today's thermal risk level and peak heat period.
          </p>
        </div>

        <div className="space-y-2.5">
          {analysis.actions.map((action, idx) => (
            <div
              key={action.id || idx}
              className={`p-3.5 rounded-2xl border transition-all flex items-start gap-3 ${
                action.priority === 'high'
                  ? 'bg-rose-50/60 border-rose-200'
                  : 'bg-[#F7FAFC] border-[#DCE6F2]'
              }`}
            >
              <div
                className={`p-1.5 rounded-xl shrink-0 mt-0.5 ${
                  action.priority === 'high'
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-white text-blue-600 border border-[#DCE6F2]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <h4 className="font-semibold text-xs sm:text-sm text-[#172033]">{action.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed font-normal">{action.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 7. Section E: 5-Day Outlook */}
      <div className="bg-white rounded-3xl border border-[#DCE6F2] p-5 sm:p-7 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-[#172033] tracking-tight flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              <span>What will the next 5 days feel like?</span>
            </h3>
            <p className="text-xs text-[#64748B] font-normal mt-0.5">
              Human-impact forecast translating future temperatures into daily heat stress.
            </p>
          </div>
          <button
            onClick={onNavigateToForecast}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
          >
            <span>5-day details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-2">
          {analysis.next5Days.map((day) => (
            <div
              key={day.date}
              className="p-3.5 rounded-2xl bg-[#F7FAFC] border border-[#DCE6F2] hover:border-blue-200 transition-all flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{day.dotColor}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#172033] text-sm">
                      {day.dayName}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold uppercase ${day.badgeClass}`}>
                      {day.riskLevel}
                    </span>
                  </div>
                  <div className="text-xs text-[#64748B] font-normal mt-0.5">
                    Worst time: <span className="font-medium text-slate-700">{day.worstTime}</span> (~{day.durationHours} hrs)
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 text-right">
                <div>
                  <div className="text-sm font-semibold text-[#172033]">
                    {day.temperatureMax}° / {day.temperatureMin}°C
                  </div>
                  <div className="text-xs text-[#64748B] font-normal">
                    {day.simpleAdvice}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 8. Section F: Who needs extra care? */}
      <div className="bg-white rounded-3xl border border-[#DCE6F2] p-5 sm:p-7 shadow-xs space-y-4">
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-[#172033] tracking-tight flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" />
            <span>Who needs extra care?</span>
          </h3>
          <p className="text-xs text-[#64748B] font-normal mt-0.5">
            Certain individuals can be affected by heat more rapidly during high temperature periods.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {analysis.vulnerableCare.map((v) => (
            <div key={v.id} className="p-3.5 rounded-2xl bg-[#F7FAFC] border border-[#DCE6F2] space-y-2">
              <h4 className="font-semibold text-xs sm:text-sm text-[#172033] flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                <span>{v.group}</span>
              </h4>
              <p className="text-xs text-slate-600 font-normal leading-relaxed">
                {v.riskDescription}
              </p>
              <div className="text-xs font-medium text-blue-900 bg-blue-50/80 p-2.5 rounded-xl border border-blue-100 mt-2">
                <strong className="font-semibold text-blue-950">Action:</strong> {v.keyAdvice}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 9. Interactive Heat Map banner */}
      <div className="bg-[#172033] text-white rounded-3xl p-5 sm:p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
            <Compass className="w-4 h-4" />
            <span>Interactive Heat Map</span>
          </div>
          <h3 className="text-base sm:text-lg font-semibold tracking-tight">
            Check heat stress in surrounding localities
          </h3>
          <p className="text-xs text-slate-300 font-normal max-w-md">
            Explore microclimates, urban heat pockets, and nearby cooler zones across your region.
          </p>
        </div>

        <button
          onClick={onNavigateToMap}
          className="py-2 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs transition-all flex items-center gap-2 cursor-pointer"
        >
          <span>Open Heat Map</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* 10. Nighttime Thermal Recovery */}
      <div className="bg-white rounded-3xl border border-[#DCE6F2] p-5 sm:p-7 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-[#DCE6F2] pb-3">
          <div className="flex items-center gap-2">
            <Moon className="w-4 h-4 text-blue-600" />
            <h3 className="text-base sm:text-lg font-semibold text-[#172033] tracking-tight">
              Will your body get a break tonight?
            </h3>
          </div>
          <span
            className={`text-xs px-2.5 py-0.5 rounded-md font-semibold border ${
              analysis.nightRecovery.status === 'Poor'
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : analysis.nightRecovery.status === 'Limited'
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}
          >
            {analysis.nightRecovery.status} Recovery
          </span>
        </div>

        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 shrink-0">
            <Moon className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="font-semibold text-xs sm:text-sm text-[#172033]">
              {analysis.nightRecovery.headline} (Night Min: {analysis.nightRecovery.nightMinTemp}°C)
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed font-normal">
              {analysis.nightRecovery.explanation}
            </p>
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-[#F7FAFC] border border-[#DCE6F2] text-xs text-slate-600 flex items-center gap-2 font-normal">
          <Heart className="w-4 h-4 text-rose-500 shrink-0" />
          <span>
            <strong className="font-semibold text-slate-700">Health Note:</strong> When night temperatures stay above 25°C, the cardiovascular system cannot drop into restorative recovery sleep.
          </span>
        </div>
      </div>

      {/* 11. Cumulative Multi-Day Heat Trend */}
      <div className="bg-white rounded-3xl border border-[#DCE6F2] p-5 sm:p-7 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-[#DCE6F2] pb-3">
          <div className="flex items-center gap-2">
            {analysis.cumulativeHeat.status.includes('building') ? (
              <TrendingUp className="w-4 h-4 text-rose-500" />
            ) : analysis.cumulativeHeat.status.includes('easing') ? (
              <TrendingDown className="w-4 h-4 text-emerald-500" />
            ) : (
              <Activity className="w-4 h-4 text-blue-600" />
            )}
            <h3 className="text-base sm:text-lg font-semibold text-[#172033] tracking-tight">
              Multi-Day Heat Trend
            </h3>
          </div>
          <span className="text-xs font-medium text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-md border border-slate-200">
            {analysis.cumulativeHeat.status}
          </span>
        </div>

        <div className="space-y-1">
          <h4 className="font-semibold text-xs sm:text-sm text-[#172033]">
            {analysis.cumulativeHeat.headline}
          </h4>
          <p className="text-xs text-slate-600 leading-relaxed font-normal">
            {analysis.cumulativeHeat.explanation}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="bg-[#F7FAFC] p-3 rounded-2xl border border-[#DCE6F2]">
            <span className="text-xs font-normal text-[#64748B] block">Next 3-Day Avg High</span>
            <div className="text-base font-semibold text-[#172033] mt-0.5">
              {analysis.cumulativeHeat.avgMax3Days}°C
            </div>
          </div>
          <div className="bg-[#F7FAFC] p-3 rounded-2xl border border-[#DCE6F2]">
            <span className="text-xs font-normal text-[#64748B] block">Next 5-Day Avg High</span>
            <div className="text-base font-semibold text-[#172033] mt-0.5">
              {analysis.cumulativeHeat.avgMax5Days}°C
            </div>
          </div>
        </div>
      </div>

      {/* 12. Expandable Scientific Details Accordion */}
      <div className="bg-white rounded-3xl border border-[#DCE6F2] p-5 sm:p-6 shadow-xs space-y-4">
        <button
          onClick={() => setShowScientificDetails(!showScientificDetails)}
          className="w-full flex items-center justify-between text-left cursor-pointer group"
        >
          <div className="flex items-center gap-2.5">
            <Activity className="w-5 h-5 text-blue-600" />
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-[#172033] group-hover:text-blue-600 transition-colors">
                Scientific Details & Meteorological Verification
              </h3>
              <p className="text-xs text-[#64748B] font-normal">
                Inspect raw biometeorological parameters (UTCI, WBGT, NOAA Heat Index)
              </p>
            </div>
          </div>
          <div className="p-1.5 rounded-xl bg-slate-100 text-slate-600 group-hover:bg-blue-50 group-hover:text-blue-600 transition-all">
            {showScientificDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {showScientificDetails && (
          <div className="pt-4 border-t border-[#DCE6F2] space-y-4 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="bg-[#F7FAFC] p-3 rounded-2xl border border-[#DCE6F2]">
                <span className="text-[11px] text-[#64748B] font-normal block">UTCI Stress</span>
                <div className="text-base font-semibold text-[#172033] mt-0.5">
                  {analysis.scientificDetails.utciC}°C
                </div>
                <div className="text-[11px] text-blue-700 font-medium mt-0.5">
                  {analysis.scientificDetails.utciStressCategory}
                </div>
              </div>

              <div className="bg-[#F7FAFC] p-3 rounded-2xl border border-[#DCE6F2]">
                <span className="text-[11px] text-[#64748B] font-normal block">WBGT (Outdoor)</span>
                <div className="text-base font-semibold text-[#172033] mt-0.5">
                  {analysis.scientificDetails.wbgtC}°C
                </div>
                <div className="text-[11px] text-[#64748B] font-normal mt-0.5">
                  ISO 7243 Liljegren
                </div>
              </div>

              <div className="bg-[#F7FAFC] p-3 rounded-2xl border border-[#DCE6F2]">
                <span className="text-[11px] text-[#64748B] font-normal block">NOAA Heat Index</span>
                <div className="text-base font-semibold text-[#172033] mt-0.5">
                  {analysis.scientificDetails.heatIndexC}°C
                </div>
                <div className="text-[11px] text-[#64748B] font-normal mt-0.5">
                  Rothfusz Formula
                </div>
              </div>

              <div className="bg-[#F7FAFC] p-3 rounded-2xl border border-[#DCE6F2]">
                <span className="text-[11px] text-[#64748B] font-normal block">Vapor Pressure</span>
                <div className="text-base font-semibold text-[#172033] mt-0.5">
                  {analysis.scientificDetails.vaporPressureKPa} kPa
                </div>
                <div className="text-[11px] text-[#64748B] font-normal mt-0.5">
                  Atmospheric Moisture
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#EFF6FF] border border-blue-100 text-slate-800 space-y-2">
              <h5 className="font-semibold text-xs uppercase tracking-wider text-blue-900">
                About the Scientific Model
              </h5>
              <p className="leading-relaxed font-normal text-xs text-slate-700">
                HeatShield AI translates raw weather inputs through peer-reviewed biometeorological algorithms. Unlike simple temperature displays, this system computes human thermo-regulatory load by coupling ambient temperature with moisture evaporation barriers (Tetens/Rothfusz) and solar radiative load (Bröde et al., 2012).
              </p>
              {onOpenDataScience && (
                <button
                  onClick={onOpenDataScience}
                  className="text-blue-700 hover:text-blue-900 font-semibold underline flex items-center gap-1 cursor-pointer pt-1"
                >
                  <span>Read complete Data & Science documentation</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 13. Discreet Meteorological Source & Timestamp */}
      <div className="text-center space-y-1 pt-2 text-xs text-[#64748B] font-normal">
        <div className="flex items-center justify-center gap-2 flex-wrap">
          <span>Weather data source: <strong className="font-semibold text-[#172033]">Open-Meteo API</strong></span>
          <span>•</span>
          <span>Observation: {sourceTimestamp || new Date().toISOString()}</span>
        </div>
        <p className="text-[11px] text-slate-400">
          HeatShield AI strictly uses verified meteorological data for human heat safety.
        </p>
      </div>
    </div>
  );
};
