/**
 * Heat Trend View
 * Analyzes whether heat is increasing, steady, or easing over the next 5 days.
 * 100% Calculated from Real Daily Forecast Meteorological Data.
 */

import React from 'react';
import { CompleteWeatherData } from '../../types/weather';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Calendar,
  Thermometer,
  ShieldAlert,
  ArrowRight,
  Sun,
  Flame,
} from 'lucide-react';

interface HeatTrendViewProps {
  weatherData: CompleteWeatherData | null;
  onNavigateToForecast?: () => void;
}

export function HeatTrendView({
  weatherData,
  onNavigateToForecast,
}: HeatTrendViewProps) {
  if (!weatherData || !weatherData.analysis) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 font-normal">
        Loading heat trend...
      </div>
    );
  }

  const { next5Days, cumulativeHeat } = weatherData.analysis;
  const location = weatherData.location;

  // Calculate day-over-day temperature delta
  const todayForecast = next5Days[0];
  const tomorrowForecast = next5Days[1];

  let dayDeltaText = 'Temperatures will remain fairly steady tomorrow.';
  if (tomorrowForecast && todayForecast) {
    const diff = tomorrowForecast.temperatureMax - todayForecast.temperatureMax;
    if (diff >= 2) {
      dayDeltaText = `Tomorrow is expected to be ${Math.round(diff)}°C hotter than today.`;
    } else if (diff <= -2) {
      dayDeltaText = `Tomorrow is expected to be ${Math.round(Math.abs(diff))}°C cooler than today.`;
    }
  }

  const getTrendIcon = () => {
    switch (cumulativeHeat.status) {
      case 'Heat is building':
        return <TrendingUp className="w-6 h-6 text-rose-600" />;
      case 'Heat is easing':
        return <TrendingDown className="w-6 h-6 text-emerald-600" />;
      default:
        return <Minus className="w-6 h-6 text-amber-600" />;
    }
  };

  const getTrendColor = () => {
    switch (cumulativeHeat.status) {
      case 'Heat is building':
        return 'bg-rose-50 text-rose-800 border-rose-200';
      case 'Heat is easing':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      default:
        return 'bg-amber-50 text-amber-800 border-amber-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium mb-2 border border-blue-100">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Multi-Day Trajectory</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
          Heat Trend
        </h1>
        <p className="text-sm sm:text-base font-normal text-slate-500 mt-1">
          Is the thermal strain building up, remaining steady, or easing around {location.locationName}?
        </p>
      </div>

      {/* Main Cumulative Trend Banner Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center">
              {getTrendIcon()}
            </div>
            <div>
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium border ${getTrendColor()}`}>
                {cumulativeHeat.status}
              </span>
              <h2 className="text-xl font-semibold text-slate-900 mt-1">
                {cumulativeHeat.headline}
              </h2>
            </div>
          </div>
        </div>

        <p className="text-sm font-normal text-slate-600 leading-relaxed">
          {cumulativeHeat.explanation}
        </p>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-normal flex items-center gap-2">
          <Thermometer className="w-4 h-4 text-blue-600 shrink-0" />
          <span>{dayDeltaText}</span>
        </div>
      </div>

      {/* 5-Day Thermal Trajectory Cards */}
      <div className="space-y-3">
        <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">
          5-Day Temperature & Hazard Trajectory
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {next5Days.map((day, idx) => (
            <div
              key={day.date}
              className={`bg-white rounded-2xl border p-4 shadow-xs flex flex-col justify-between gap-3 ${
                idx === 0 ? 'border-blue-400 ring-2 ring-blue-500/10' : 'border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-slate-900">{day.dayName}</span>
                  {idx === 0 && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-medium border border-blue-100">
                      Today
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-400 font-normal mt-0.5">
                  {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-xl font-semibold text-slate-900">
                    {day.temperatureMax}°C
                  </span>
                  <span className="text-xs font-normal text-slate-400">
                    / {day.temperatureMin}°C
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 font-normal">
                  Feels like {day.apparentTemperatureMax}°C
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-medium inline-block ${day.badgeClass}`}
                >
                  {day.riskLevel}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Atmospheric Context */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 font-normal leading-relaxed space-y-1">
        <div className="font-semibold text-slate-800">
          How Heat Trends Are Calculated:
        </div>
        <p>
          HeatShield evaluates rolling 3-day and 5-day temperature deltas alongside nighttime low recovery thresholds. Multi-day persistent heat prevents buildings from cooling down and causes cumulative human physical exhaustion.
        </p>
      </div>
    </div>
  );
}
