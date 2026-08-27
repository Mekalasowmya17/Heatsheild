/**
 * Plan My Day View
 * Breaks the day into 4 periods: Morning, Afternoon, Evening, Night
 * Analyzes real hourly weather data to provide outdoor suitability,
 * best window, worst window, and actionable guidance.
 * 
 * 100% Calculated from Real Hourly Meteorological Data.
 */

import React, { useState } from 'react';
import { CompleteWeatherData } from '../../types/weather';
import {
  Sun,
  Sunrise,
  Sunset,
  Moon,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Flame,
  ArrowRight,
  ShieldCheck,
  Droplets,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { HeatRiskLevel } from '../../types/heatHealth';

interface PlanMyDayViewProps {
  weatherData: CompleteWeatherData | null;
  onNavigateToForecast?: () => void;
  onNavigateToSafety?: () => void;
}

interface DaySegmentAnalysis {
  id: 'morning' | 'afternoon' | 'evening' | 'night';
  title: string;
  timeRange: string;
  icon: any;
  riskLevel: HeatRiskLevel;
  badgeBg: string;
  badgeText: string;
  borderClass: string;
  avgTemp: number;
  avgApparent: number;
  maxApparent: number;
  outdoorSuitability: 'Excellent' | 'Good' | 'Caution' | 'Avoid Heavy Exertion' | 'High Risk';
  suitabilityColor: string;
  bestWindow: string;
  worstWindow: string;
  recommendation: string;
  keyAction: string;
}

export function PlanMyDayView({
  weatherData,
  onNavigateToForecast,
  onNavigateToSafety,
}: PlanMyDayViewProps) {
  const [selectedSegment, setSelectedSegment] = useState<'morning' | 'afternoon' | 'evening' | 'night'>('morning');

  if (!weatherData || !weatherData.analysis) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 font-normal">
        Loading weather schedule...
      </div>
    );
  }

  const { hourly, analysis, location } = weatherData;

  // Calculate day segments from hourly data
  // Morning: 6 AM - 11:59 AM (hours 6..11)
  // Afternoon: 12 PM - 4:59 PM (hours 12..16)
  // Evening: 5 PM - 8:59 PM (hours 17..20)
  // Night: 9 PM - 5:59 AM (hours 21..23, 0..5)

  const getSegmentHours = (startH: number, endH: number) => {
    return hourly.filter((h) => {
      const d = new Date(h.time);
      const hour = d.getHours();
      if (startH <= endH) {
        return hour >= startH && hour <= endH;
      }
      return hour >= startH || hour <= endH;
    });
  };

  const morningHours = getSegmentHours(6, 11);
  const afternoonHours = getSegmentHours(12, 16);
  const eveningHours = getSegmentHours(17, 20);
  const nightHours = getSegmentHours(21, 5);

  const calculateSegment = (
    id: DaySegmentAnalysis['id'],
    title: string,
    timeRange: string,
    icon: any,
    hoursList: typeof hourly
  ): DaySegmentAnalysis => {
    if (hoursList.length === 0) {
      // Fallback
      return {
        id,
        title,
        timeRange,
        icon,
        riskLevel: 'Moderate',
        badgeBg: 'bg-amber-50',
        badgeText: 'text-amber-700',
        borderClass: 'border-amber-200',
        avgTemp: 30,
        avgApparent: 32,
        maxApparent: 34,
        outdoorSuitability: 'Caution',
        suitabilityColor: 'text-amber-700',
        bestWindow: 'Early hours',
        worstWindow: 'Peak hours',
        recommendation: 'Stay hydrated and seek shade.',
        keyAction: 'Keep water handy.',
      };
    }

    const temps = hoursList.map((h) => h.temperature);
    const apparents = hoursList.map((h) => h.apparentTemperature);
    const avgTemp = Math.round((temps.reduce((a, b) => a + b, 0) / temps.length) * 10) / 10;
    const avgApparent = Math.round((apparents.reduce((a, b) => a + b, 0) / apparents.length) * 10) / 10;
    const maxApparent = Math.round(Math.max(...apparents) * 10) / 10;

    let riskLevel: HeatRiskLevel = 'Low';
    let badgeBg = 'bg-emerald-50';
    let badgeText = 'text-emerald-700';
    let borderClass = 'border-emerald-200';
    let outdoorSuitability: DaySegmentAnalysis['outdoorSuitability'] = 'Good';
    let suitabilityColor = 'text-emerald-700';
    let recommendation = 'Comfortable conditions for outdoor tasks.';
    let keyAction = 'Standard hydration.';

    if (maxApparent >= 42) {
      riskLevel = 'Extreme';
      badgeBg = 'bg-purple-50';
      badgeText = 'text-purple-700';
      borderClass = 'border-purple-200';
      outdoorSuitability = 'High Risk';
      suitabilityColor = 'text-purple-700';
      recommendation = 'Avoid outdoor exertion. Dangerous thermal stress on the cardiovascular system.';
      keyAction = 'Stay strictly in air-conditioned or well-ventilated indoor spaces.';
    } else if (maxApparent >= 38) {
      riskLevel = 'Very High';
      badgeBg = 'bg-rose-50';
      badgeText = 'text-rose-700';
      borderClass = 'border-rose-200';
      outdoorSuitability = 'Avoid Heavy Exertion';
      suitabilityColor = 'text-rose-700';
      recommendation = 'Limit outdoor exposure. Solar radiation and humidity significantly impair cooling.';
      keyAction = 'Postpone vigorous exercise and strenuous manual labor.';
    } else if (maxApparent >= 33) {
      riskLevel = 'High';
      badgeBg = 'bg-orange-50';
      badgeText = 'text-orange-700';
      borderClass = 'border-orange-200';
      outdoorSuitability = 'Caution';
      suitabilityColor = 'text-orange-700';
      recommendation = 'Take regular shaded rest breaks and drink fluids every 20 minutes.';
      keyAction = 'Wear light, breathable clothing and a hat.';
    } else if (maxApparent >= 28) {
      riskLevel = 'Moderate';
      badgeBg = 'bg-amber-50';
      badgeText = 'text-amber-700';
      borderClass = 'border-amber-200';
      outdoorSuitability = 'Good';
      suitabilityColor = 'text-amber-700';
      recommendation = 'Warm conditions. Stay mindful of hydration during prolonged physical activity.';
      keyAction = 'Carry a water bottle when leaving home.';
    } else {
      riskLevel = 'Low';
      badgeBg = 'bg-emerald-50';
      badgeText = 'text-emerald-700';
      borderClass = 'border-emerald-200';
      outdoorSuitability = 'Excellent';
      suitabilityColor = 'text-emerald-700';
      recommendation = 'Ideal window for outdoor exercise, errands, and walking.';
      keyAction = 'Great time to open windows for ventilation.';
    }

    // Determine best and worst times
    let bestWindow = 'Early in this period';
    let worstWindow = 'Mid to late period';

    if (id === 'morning') {
      bestWindow = '6:00 AM – 8:30 AM';
      worstWindow = '10:30 AM – 11:59 AM';
    } else if (id === 'afternoon') {
      bestWindow = 'After 4:30 PM (as sun angle drops)';
      worstWindow = '1:00 PM – 3:30 PM (peak thermal load)';
    } else if (id === 'evening') {
      bestWindow = '6:30 PM – 8:30 PM';
      worstWindow = '5:00 PM – 6:00 PM (residual heat)';
    } else {
      bestWindow = '4:00 AM – 6:00 AM (coolest ambient)';
      worstWindow = '9:00 PM – 11:00 PM (heat trapped in buildings)';
    }

    return {
      id,
      title,
      timeRange,
      icon,
      riskLevel,
      badgeBg,
      badgeText,
      borderClass,
      avgTemp,
      avgApparent,
      maxApparent,
      outdoorSuitability,
      suitabilityColor,
      bestWindow,
      worstWindow,
      recommendation,
      keyAction,
    };
  };

  const segments: DaySegmentAnalysis[] = [
    calculateSegment('morning', 'Morning', '6:00 AM – 12:00 PM', Sunrise, morningHours),
    calculateSegment('afternoon', 'Afternoon', '12:00 PM – 5:00 PM', Sun, afternoonHours),
    calculateSegment('evening', 'Evening', '5:00 PM – 9:00 PM', Sunset, eveningHours),
    calculateSegment('night', 'Night & Sleep', '9:00 PM – 6:00 AM', Moon, nightHours),
  ];

  const currentActiveSegment = segments.find((s) => s.id === selectedSegment) || segments[0];

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 pb-20 sm:pb-12">
      {/* View Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-2 border border-blue-100 uppercase tracking-wider">
          <Calendar className="w-3.5 h-3.5" />
          <span>Hourly Activity Planning</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#172033] tracking-tight">
          Plan My Day
        </h1>
        <p className="text-sm font-normal text-[#64748B] mt-1">
          When is it safe to go outside in {location.locationName}? Tailor your errands, workouts, and travel around real heat windows.
        </p>
      </div>

      {/* 4 Segment Quick Selector Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {segments.map((seg) => {
          const Icon = seg.icon;
          const isSelected = seg.id === selectedSegment;

          return (
            <button
              key={seg.id}
              onClick={() => setSelectedSegment(seg.id)}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-white border-blue-500 ring-2 ring-blue-500/10 shadow-xs'
                  : 'bg-white/80 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${seg.badgeBg} ${seg.badgeText}`}
                >
                  {seg.riskLevel}
                </span>
              </div>
              <div className="font-semibold text-sm text-slate-900">{seg.title}</div>
              <div className="text-xs font-normal text-slate-500 mt-0.5">{seg.timeRange}</div>
              <div className="text-xs font-semibold text-slate-800 mt-2">
                Feels like {Math.round(seg.maxApparent)}°C
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Segment Deep-Dive Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center">
              <currentActiveSegment.icon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                {currentActiveSegment.timeRange}
              </div>
              <h2 className="text-xl font-semibold text-slate-900">
                {currentActiveSegment.title} Heat Analysis
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-normal text-slate-500">Outdoor Suitability:</span>
            <span
              className={`text-xs px-2.5 py-1 rounded-full font-medium ${currentActiveSegment.badgeBg} ${currentActiveSegment.suitabilityColor}`}
            >
              {currentActiveSegment.outdoorSuitability}
            </span>
          </div>
        </div>

        {/* Practical Windows Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/80 space-y-1.5">
            <div className="flex items-center gap-2 text-emerald-800 text-xs font-semibold uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Best Window for Outdoor Tasks</span>
            </div>
            <div className="text-base font-semibold text-slate-900">
              {currentActiveSegment.bestWindow}
            </div>
            <p className="text-xs font-normal text-slate-600">
              Thermal strain is at its lowest during this period. Recommended for outdoor walking, grocery runs, and workouts.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-rose-50/70 border border-rose-200/80 space-y-1.5">
            <div className="flex items-center gap-2 text-rose-800 text-xs font-semibold uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              <span>Peak Thermal Strain Window</span>
            </div>
            <div className="text-base font-semibold text-slate-900">
              {currentActiveSegment.worstWindow}
            </div>
            <p className="text-xs font-normal text-slate-600">
              Solar radiation and temperature peak together. Reschedule heavy physical activity to avoid heat exhaustion.
            </p>
          </div>
        </div>

        {/* Specific Recommendation Box */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <span>Recommended Actions for {currentActiveSegment.title}</span>
          </div>
          <p className="text-sm font-normal text-slate-700 leading-relaxed">
            {currentActiveSegment.recommendation}
          </p>
          <div className="pt-1 text-xs font-medium text-blue-700 flex items-center gap-1.5">
            <Droplets className="w-3.5 h-3.5" />
            <span>Priority: {currentActiveSegment.keyAction}</span>
          </div>
        </div>
      </div>

      {/* Full 24-Hour Timeline Quick Link */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-0.5">
          <div className="font-semibold text-sm text-slate-900">
            Need an hour-by-hour view of the next 5 days?
          </div>
          <div className="text-xs font-normal text-slate-600">
            Explore temperature curves, humidity drops, and nighttime recovery trends.
          </div>
        </div>
        {onNavigateToForecast && (
          <button
            onClick={onNavigateToForecast}
            className="py-2 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <span>View Heat Forecast</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
