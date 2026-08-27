/**
 * Heat Forecast Screen - HeatShield AI
 * Human Heat Impact Forecast: 5-Day outlook and 24-Hour Diurnal Timeline
 * Visual Identity: Light Blue + White (#2563EB, #EFF6FF, #F7FAFC, #FFFFFF, #172033)
 */

import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Sun,
  Flame,
  Moon,
  Info,
  ChevronRight,
  Sparkles,
  MapPin,
  Compass,
} from 'lucide-react';
import { CompleteWeatherData } from '../../types/weather';

interface HeatForecastViewProps {
  weatherData: CompleteWeatherData | null;
  onChangeLocation: () => void;
  tempUnit?: 'C' | 'F';
}

export const HeatForecastView: React.FC<HeatForecastViewProps> = ({
  weatherData,
  onChangeLocation,
  tempUnit = 'C',
}) => {
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(0);
  const [selectedHourIdx, setSelectedHourIdx] = useState<number>(0);

  if (!weatherData) return null;

  const convertTemp = (tempC?: number) => {
    if (tempC == null) return null;
    if (tempUnit === 'F') {
      return Math.round((tempC * 9) / 5 + 32);
    }
    return Math.round(tempC);
  };

  const { analysis, location } = weatherData;
  const currentDayForecast = analysis.next5Days[selectedDayIdx] || analysis.next5Days[0];
  const activeHourPoint = analysis.hourlyTimeline[selectedHourIdx] || analysis.hourlyTimeline[0];

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 pb-20 sm:pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div>
          <div className="flex items-center gap-2 text-blue-600 text-xs font-semibold uppercase tracking-wider mb-1">
            <Calendar className="w-4 h-4" />
            <span>Multi-Day Heat Trajectory</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#172033] tracking-tight">
            5-Day Heat Health Forecast
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] font-normal mt-0.5">
            Predictive physiological thermal stress for {location.locationName}.
          </p>
        </div>

        <button
          onClick={onChangeLocation}
          className="py-2 px-3.5 rounded-xl bg-white hover:bg-slate-50 border border-[#DCE6F2] text-[#172033] font-medium text-xs shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <Compass className="w-3.5 h-3.5 text-blue-600" />
          <span>Change Location</span>
        </button>
      </div>

      {/* 5-Day Selector Bento Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {analysis.next5Days.map((day, idx) => {
          const isSelected = selectedDayIdx === idx;
          return (
            <button
              key={day.date}
              onClick={() => setSelectedDayIdx(idx)}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-blue-50/90 border-blue-500 text-blue-900 shadow-xs ring-2 ring-blue-500/20'
                  : 'bg-white text-[#172033] border-[#DCE6F2] hover:border-blue-200 hover:bg-[#F7FAFC]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-semibold ${isSelected ? 'text-blue-700' : 'text-[#64748B]'}`}>
                  {day.dayName}
                </span>
                <span className="text-base">{day.dotColor}</span>
              </div>
              <div className="text-lg sm:text-xl font-semibold mt-1">
                {convertTemp(day.temperatureMax)}°
                <span className="text-xs font-normal text-[#64748B]"> / {convertTemp(day.temperatureMin)}°{tempUnit}</span>
              </div>
              <div className={`text-[11px] font-semibold uppercase tracking-wider mt-1 truncate ${
                isSelected ? 'text-blue-700' : 'text-[#64748B]'
              }`}>
                {day.riskLevel}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Day Deep Dive Card */}
      <div className="bg-white rounded-3xl border border-[#DCE6F2] p-6 sm:p-7 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE6F2] pb-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{currentDayForecast.dotColor}</span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-semibold text-[#172033]">
                  {currentDayForecast.dayName}'s Heat Assessment
                </h2>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold uppercase ${currentDayForecast.badgeClass}`}>
                  {currentDayForecast.riskLevel}
                </span>
              </div>
              <p className="text-xs text-[#64748B] font-normal mt-0.5">
                Expected daytime high: <strong className="font-semibold text-[#172033]">{convertTemp(currentDayForecast.temperatureMax)}°{tempUnit}</strong> (Feels like {convertTemp(currentDayForecast.apparentTemperatureMax)}°{tempUnit})
              </p>
            </div>
          </div>
        </div>

        {/* 3 Metrics for Selected Day */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-[#F7FAFC] p-4 rounded-2xl border border-[#DCE6F2] space-y-1">
            <div className="text-xs font-semibold text-[#64748B] flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>Worst Period</span>
            </div>
            <div className="text-base font-semibold text-[#172033]">
              {currentDayForecast.worstTime}
            </div>
            <p className="text-xs text-[#64748B] font-normal">Maximum thermal load</p>
          </div>

          <div className="bg-[#F7FAFC] p-4 rounded-2xl border border-[#DCE6F2] space-y-1">
            <div className="text-xs font-semibold text-[#64748B] flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-500" />
              <span>High Heat Duration</span>
            </div>
            <div className="text-base font-semibold text-[#172033]">
              ~{currentDayForecast.durationHours} hours
            </div>
            <p className="text-xs text-[#64748B] font-normal">Elevated daytime stress</p>
          </div>

          <div className="bg-[#F7FAFC] p-4 rounded-2xl border border-[#DCE6F2] space-y-1">
            <div className="text-xs font-semibold text-[#64748B] flex items-center gap-1.5">
              <Moon className="w-4 h-4 text-blue-600" />
              <span>Night Recovery</span>
            </div>
            <div className="text-base font-semibold text-[#172033]">
              {currentDayForecast.nightRecovery} Recovery
            </div>
            <p className="text-xs text-[#64748B] font-normal">Min night: {convertTemp(currentDayForecast.temperatureMin)}°{tempUnit}</p>
          </div>
        </div>

        {/* Action Advice */}
        <div className="p-4 rounded-2xl bg-[#EFF6FF] border border-blue-100 space-y-1">
          <h3 className="font-semibold text-xs uppercase tracking-wider text-blue-900">
            Recommended Daily Guidance
          </h3>
          <p className="text-xs text-blue-950 leading-relaxed font-normal">
            {currentDayForecast.simpleAdvice}. Prioritize heavy outdoor exertion before 9:00 AM or after sunset to minimize cardiovascular thermal load.
          </p>
        </div>
      </div>

      {/* 24-Hour Interactive Diurnal Heat Timeline */}
      <div className="bg-white rounded-3xl border border-[#DCE6F2] p-6 sm:p-7 shadow-xs space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-[#172033] tracking-tight flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            <span>24-Hour Diurnal Thermal Timeline</span>
          </h2>
          <p className="text-xs text-[#64748B] font-normal mt-0.5">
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
                    ? 'bg-blue-50/90 border-blue-500 text-blue-900 shadow-xs ring-2 ring-blue-500/20'
                    : h.isWorstPeriod
                    ? 'bg-rose-50/70 border-rose-200 text-[#172033]'
                    : 'bg-[#F7FAFC] border-[#DCE6F2] hover:bg-slate-100 text-[#172033]'
                }`}
              >
                <div className={`text-xs font-semibold ${isSelected ? 'text-blue-700' : 'text-[#64748B]'}`}>
                  {h.displayTime}
                </div>
                <div className="text-xl my-0.5">{h.dotColor}</div>
                <div className="text-sm font-semibold">
                  {convertTemp(h.temperature)}°{tempUnit}
                </div>
                <div className={`text-[10px] font-semibold uppercase truncate ${
                  isSelected ? 'text-blue-700' : 'text-[#64748B]'
                }`}>
                  {h.riskLevel}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Hour Details */}
        <div className="p-4 rounded-2xl bg-[#F7FAFC] border border-[#DCE6F2] space-y-3">
          <div className="flex items-center justify-between border-b border-[#DCE6F2] pb-2">
            <div className="flex items-center gap-2">
              <span className="text-xl">{activeHourPoint.dotColor}</span>
              <span className="font-semibold text-sm text-[#172033]">
                {activeHourPoint.displayTime} Heat Risk: {activeHourPoint.riskLevel}
              </span>
            </div>
            <span className="text-xs font-medium text-[#64748B]">
              Feels like {convertTemp(activeHourPoint.apparentTemperature)}°{tempUnit}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-white border border-[#DCE6F2]">
              <span className="text-[11px] text-[#64748B] font-medium block">Temperature</span>
              <span className="font-semibold text-[#172033]">{convertTemp(activeHourPoint.temperature)}°{tempUnit}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-[#DCE6F2]">
              <span className="text-[11px] text-[#64748B] font-medium block">Relative Humidity</span>
              <span className="font-semibold text-[#172033]">{activeHourPoint.relativeHumidity}%</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-[#DCE6F2]">
              <span className="text-[11px] text-[#64748B] font-medium block">UTCI Stress</span>
              <span className="font-semibold text-[#172033]">{convertTemp(activeHourPoint.utci)}°{tempUnit}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-[#DCE6F2]">
              <span className="text-[11px] text-[#64748B] font-medium block">Outdoor WBGT</span>
              <span className="font-semibold text-[#172033]">{convertTemp(activeHourPoint.wbgt)}°{tempUnit}</span>
            </div>
          </div>

          <div className="text-xs text-slate-700 font-normal">
            💡 <strong className="font-semibold text-[#172033]">Guidance for this hour:</strong> {activeHourPoint.advice}
          </div>
        </div>
      </div>
    </div>
  );
};
