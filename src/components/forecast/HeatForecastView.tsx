/**
 * Heat Forecast Screen - HeatShield AI
 * Human Heat Impact Forecast: 5-Day outlook and 24-Hour Diurnal Timeline
 */

import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Sun,
  Droplets,
  Wind,
  ShieldCheck,
  AlertTriangle,
  Flame,
  ArrowRight,
  Info,
  Moon,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { CompleteWeatherData } from '../../types/weather';
import { DailyHeatRiskForecast, HourlyHeatRiskPoint } from '../../types/heatHealth';

interface HeatForecastViewProps {
  weatherData: CompleteWeatherData | null;
  onChangeLocation: () => void;
}

export const HeatForecastView: React.FC<HeatForecastViewProps> = ({
  weatherData,
  onChangeLocation,
}) => {
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(0);
  const [selectedHourIdx, setSelectedHourIdx] = useState<number>(0);

  if (!weatherData) return null;

  const { analysis, location, hourly, daily } = weatherData;
  const currentDayForecast = analysis.next5Days[selectedDayIdx] || analysis.next5Days[0];
  const activeHourPoint = analysis.hourlyTimeline[selectedHourIdx] || analysis.hourlyTimeline[0];

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Heat Forecast
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-normal mt-0.5">
            5-Day human thermal stress projections for {location.locationName}.
          </p>
        </div>
      </div>

      {/* 5-Day Selector Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {analysis.next5Days.map((day, idx) => {
          const isSelected = selectedDayIdx === idx;
          return (
            <button
              key={day.date}
              onClick={() => setSelectedDayIdx(idx)}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm ring-2 ring-rose-500/20'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-semibold ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                  {day.dayName}
                </span>
                <span className="text-base">{day.dotColor}</span>
              </div>
              <div className="text-lg font-semibold mt-1">
                {day.temperatureMax}°<span className={`text-xs font-normal ${isSelected ? 'text-slate-400' : 'text-slate-400'}`}> / {day.temperatureMin}°</span>
              </div>
              <div className={`text-[10px] font-medium uppercase tracking-wider mt-1 truncate ${
                isSelected ? 'text-rose-400' : 'text-slate-500'
              }`}>
                {day.riskLevel}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Day Deep Dive Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{currentDayForecast.dotColor}</span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-semibold text-slate-900">
                  {currentDayForecast.dayName}'s Heat Assessment
                </h3>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium uppercase ${currentDayForecast.badgeClass}`}>
                  {currentDayForecast.riskLevel}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-normal mt-0.5">
                Expected daytime high: <strong className="font-semibold text-slate-700">{currentDayForecast.temperatureMax}°C</strong> (Feels like {currentDayForecast.apparentTemperatureMax}°C)
              </p>
            </div>
          </div>
        </div>

        {/* 3 Metrics for Selected Day */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
            <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-rose-500" />
              <span>Worst Period</span>
            </div>
            <div className="text-base font-semibold text-slate-900">
              {currentDayForecast.worstTime}
            </div>
            <p className="text-xs text-slate-500 font-normal">Maximum thermal hazard</p>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
            <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-500" />
              <span>High Heat Duration</span>
            </div>
            <div className="text-base font-semibold text-slate-900">
              ~{currentDayForecast.durationHours} hours
            </div>
            <p className="text-xs text-slate-500 font-normal">Elevated daytime stress</p>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
            <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <Moon className="w-4 h-4 text-indigo-500" />
              <span>Night Recovery</span>
            </div>
            <div className="text-base font-semibold text-slate-900">
              {currentDayForecast.nightRecovery} Recovery
            </div>
            <p className="text-xs text-slate-500 font-normal">Min night: {currentDayForecast.temperatureMin}°C</p>
          </div>
        </div>

        {/* Action Advice */}
        <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-1">
          <h4 className="font-semibold text-xs uppercase tracking-wider text-amber-900">
            Recommended Daily Guidance
          </h4>
          <p className="text-xs text-amber-950 leading-relaxed font-normal">
            {currentDayForecast.simpleAdvice}. Prioritize heavy outdoor exertion before 9:00 AM or after sunset to minimize cardiovascular thermal load.
          </p>
        </div>
      </div>

      {/* 24-Hour Interactive Diurnal Heat Timeline */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-5">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 tracking-tight flex items-center gap-2">
            <Clock className="w-5 h-5 text-rose-500" />
            <span>24-Hour Diurnal Thermal Timeline</span>
          </h3>
          <p className="text-xs text-slate-500 font-normal mt-0.5">
            Click any hour to inspect detailed physiological stress conditions.
          </p>
        </div>

        {/* Hourly Cards Grid */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {analysis.hourlyTimeline.slice(0, 12).map((h, idx) => {
            const isSelected = selectedHourIdx === idx;
            return (
              <button
                key={h.time}
                onClick={() => setSelectedHourIdx(idx)}
                className={`p-3 rounded-2xl border text-center space-y-1 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm ring-2 ring-rose-500/30'
                    : h.isWorstPeriod
                    ? 'bg-rose-50 border-rose-200 text-slate-900'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-800'
                }`}
              >
                <div className={`text-xs font-semibold ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                  {h.displayTime}
                </div>
                <div className="text-xl my-0.5">{h.dotColor}</div>
                <div className="text-sm font-semibold">
                  {Math.round(h.temperature)}°C
                </div>
                <div className={`text-[10px] font-medium uppercase truncate ${
                  isSelected ? 'text-rose-400' : 'text-slate-500'
                }`}>
                  {h.riskLevel}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Hour Details */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <div className="flex items-center gap-2">
              <span className="text-xl">{activeHourPoint.dotColor}</span>
              <span className="font-semibold text-sm text-slate-900">
                {activeHourPoint.displayTime} Heat Risk: {activeHourPoint.riskLevel}
              </span>
            </div>
            <span className="text-xs font-medium text-slate-600">
              Feels like {Math.round(activeHourPoint.apparentTemperature)}°C
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-white border border-slate-200">
              <span className="text-[11px] text-slate-400 font-medium block">Temperature</span>
              <span className="font-semibold text-slate-900">{activeHourPoint.temperature}°C</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-slate-200">
              <span className="text-[11px] text-slate-400 font-medium block">Relative Humidity</span>
              <span className="font-semibold text-slate-900">{activeHourPoint.relativeHumidity}%</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-slate-200">
              <span className="text-[11px] text-slate-400 font-medium block">UTCI Stress</span>
              <span className="font-semibold text-slate-900">{activeHourPoint.utci}°C</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-slate-200">
              <span className="text-[11px] text-slate-400 font-medium block">Outdoor WBGT</span>
              <span className="font-semibold text-slate-900">{activeHourPoint.wbgt}°C</span>
            </div>
          </div>

          <div className="text-xs text-slate-600 font-normal">
            💡 <strong className="font-semibold text-slate-800">Guidance for this hour:</strong> {activeHourPoint.advice}
          </div>
        </div>
      </div>
    </div>
  );
};
