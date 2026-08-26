/**
 * Your Heat History View
 * Transparently displays real recorded thermal observations over past days
 * from local persistence without fabricating any fake records.
 */

import React, { useState, useEffect } from 'react';
import { CompleteWeatherData } from '../../types/weather';
import {
  getRecordedHeatHistory,
  DailyHeatRecord,
} from '../../services/historyService';
import {
  History,
  Calendar,
  Flame,
  Thermometer,
  Sparkles,
  Info,
  CheckCircle2,
} from 'lucide-react';

interface HeatHistoryViewProps {
  weatherData: CompleteWeatherData | null;
}

export function HeatHistoryView({ weatherData }: HeatHistoryViewProps) {
  const [records, setRecords] = useState<DailyHeatRecord[]>([]);

  useEffect(() => {
    const list = getRecordedHeatHistory();
    setRecords(list);
  }, []);

  const totalRecordedDays = records.length;
  const hottestRecord = records.length > 0
    ? records.reduce((prev, curr) => (curr.maxTemperature > prev.maxTemperature ? curr : prev), records[0])
    : null;

  const extremeCount = records.filter(
    (r) => r.riskLevel === 'Extreme' || r.riskLevel === 'Very High'
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium mb-2 border border-blue-100">
          <History className="w-3.5 h-3.5" />
          <span>Local Observation Log</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
          Your Heat History
        </h1>
        <p className="text-sm sm:text-base font-normal text-slate-500 mt-1">
          Historical record of daily maximum temperatures and risk levels observed while using HeatShield AI.
        </p>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-1">
          <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            Days Logged
          </div>
          <div className="text-2xl font-semibold text-slate-900">
            {totalRecordedDays}
          </div>
          <div className="text-[11px] text-slate-500 font-normal">
            Real observation sessions
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-1">
          <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            Peak Recorded High
          </div>
          <div className="text-2xl font-semibold text-slate-900">
            {hottestRecord ? `${hottestRecord.maxTemperature}°C` : '—'}
          </div>
          <div className="text-[11px] text-slate-500 font-normal truncate">
            {hottestRecord ? hottestRecord.locationName : 'No prior records'}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-1">
          <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            Very High / Extreme Days
          </div>
          <div className="text-2xl font-semibold text-slate-900">
            {extremeCount}
          </div>
          <div className="text-[11px] text-slate-500 font-normal">
            Elevated caution days
          </div>
        </div>
      </div>

      {/* History List or Honest Empty State */}
      {records.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 mx-auto flex items-center justify-center">
            <Calendar className="w-6 h-6" />
          </div>
          <div className="font-semibold text-base text-slate-900">
            Heat history will appear as we collect more data
          </div>
          <p className="text-xs font-normal text-slate-500 max-w-md mx-auto leading-relaxed">
            HeatShield AI records daily observations whenever you check heat conditions for your saved locations. We never fabricate historical temperatures. Check back tomorrow to see your multi-day history grow.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs divide-y divide-slate-100">
          <div className="p-4 bg-slate-50 font-semibold text-xs text-slate-700">
            Logged Daily Observations
          </div>
          {records.map((item) => (
            <div
              key={item.id}
              className="p-4 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/50 transition-colors"
            >
              <div>
                <div className="font-semibold text-sm text-slate-900">
                  {item.locationName}
                </div>
                <div className="text-xs text-slate-400 font-normal">
                  {new Date(item.date).toLocaleDateString('en-US', {
                    weekday: 'short',
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-sm font-semibold text-slate-900">
                    {item.maxTemperature}°C max
                  </div>
                  <div className="text-xs text-slate-500 font-normal">
                    Feels like {item.maxApparentTemperature}°C
                  </div>
                </div>

                <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-slate-100 text-slate-700 border border-slate-200">
                  {item.riskLevel}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
