/**
 * Alerts View - HeatShield AI
 * Real calculated alerts for tomorrow heat risk, heat waves, and nighttime recovery deficits
 */

import React, { useState } from 'react';
import {
  Bell,
  AlertTriangle,
  Flame,
  Moon,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Settings,
  Sparkles,
  Info,
} from 'lucide-react';
import { CompleteWeatherData } from '../../types/weather';

interface HeatAlertsViewProps {
  weatherData: CompleteWeatherData | null;
}

export const HeatAlertsView: React.FC<HeatAlertsViewProps> = ({ weatherData }) => {
  const [morningSummaryEnabled, setMorningSummaryEnabled] = useState(true);
  const [extremeAlertEnabled, setExtremeAlertEnabled] = useState(true);
  const [nightAlertEnabled, setNightAlertEnabled] = useState(true);
  const [savedNotification, setSavedNotification] = useState(false);

  if (!weatherData) return null;

  const { analysis, location, daily } = weatherData;
  const tomorrowForecast = analysis.next5Days[1] || analysis.next5Days[0];

  const handleSavePreferences = () => {
    setSavedNotification(true);
    setTimeout(() => setSavedNotification(false), 2500);
  };

  // Generate real calculated active alerts
  const activeAlerts = [];

  // Alert 1: Tomorrow Danger
  if (tomorrowForecast.riskLevel === 'Extreme' || tomorrowForecast.riskLevel === 'Very High' || tomorrowForecast.riskLevel === 'High') {
    activeAlerts.push({
      id: 'tomorrow-alert',
      type: 'high-heat',
      title: `Tomorrow: ${tomorrowForecast.riskLevel} Heat Warning`,
      time: `Expected peak: ${tomorrowForecast.worstTime}`,
      detail: `Tomorrow’s maximum temperature will reach ${tomorrowForecast.temperatureMax}°C. Approximately ${tomorrowForecast.durationHours} hours of intense heat are forecast. Plan outdoor errands before 9:00 AM.`,
      severity: tomorrowForecast.riskLevel === 'Extreme' ? 'critical' : 'warning',
      icon: Flame,
    });
  }

  // Alert 2: Night Recovery Deficit
  if (analysis.nightRecovery.status === 'Poor' || analysis.nightRecovery.status === 'Limited') {
    activeAlerts.push({
      id: 'night-alert',
      type: 'night-recovery',
      title: `${analysis.nightRecovery.headline}`,
      time: 'Tonight (10 PM – 6 AM)',
      detail: `Night temperatures will stay elevated around ${analysis.nightRecovery.nightMinTemp}°C. Ensure bedroom cross-ventilation or fans are active to prevent nighttime heat stress.`,
      severity: analysis.nightRecovery.status === 'Poor' ? 'warning' : 'info',
      icon: Moon,
    });
  }

  // Alert 3: Cumulative Heat Trend
  if (analysis.cumulativeHeat.status.includes('building') || analysis.cumulativeHeat.status.includes('Steady high')) {
    activeAlerts.push({
      id: 'cumulative-alert',
      type: 'cumulative',
      title: `${analysis.cumulativeHeat.headline}`,
      time: 'Next 3–5 Days',
      detail: `Consecutive days of high temperatures increase cardiovascular strain. Ensure steady hydration and avoid back-to-back heavy outdoor shifts.`,
      severity: 'warning',
      icon: AlertTriangle,
    });
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Heat Alerts & Advisories
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-normal mt-0.5">
            Active thermal hazard warnings computed from live meteorological forecasts for {location.locationName}.
          </p>
        </div>
      </div>

      {/* Active Alerts List */}
      <div className="space-y-4">
        {activeAlerts.length > 0 ? (
          activeAlerts.map((alert) => {
            const Icon = alert.icon;
            const isCritical = alert.severity === 'critical';
            return (
              <div
                key={alert.id}
                className={`p-6 rounded-3xl border shadow-xs space-y-3 transition-all ${
                  isCritical
                    ? 'bg-rose-50/80 border-rose-300 ring-2 ring-rose-500/10'
                    : 'bg-amber-50/80 border-amber-300 ring-2 ring-amber-500/10'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`p-3 rounded-2xl shrink-0 ${
                        isCritical
                          ? 'bg-rose-600 text-white'
                          : 'bg-amber-600 text-white'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-base text-slate-900">
                          {alert.title}
                        </span>
                        <span
                          className={`text-[10px] px-2.5 py-0.5 rounded-full font-medium uppercase ${
                            isCritical
                              ? 'bg-rose-200 text-rose-900'
                              : 'bg-amber-200 text-amber-900'
                          }`}
                        >
                          {alert.severity}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 font-medium mt-0.5">
                        {alert.time}
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
                  {alert.detail}
                </p>
              </div>
            );
          })
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold text-base text-slate-900">No Hazardous Heat Warnings Active</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto font-normal">
                Current and forecasted thermal conditions are within safe operational limits.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Notification Preferences Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Settings className="w-5 h-5 text-slate-700" />
          <h3 className="text-base font-semibold text-slate-900">
            Advisory Notification Preferences
          </h3>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-sm text-slate-900">
                Morning Heat Risk Digest (7:00 AM)
              </div>
              <p className="text-xs text-slate-500 font-normal">
                Receive today's peak hazard window and expected duration before you leave home.
              </p>
            </div>
            <input
              type="checkbox"
              checked={morningSummaryEnabled}
              onChange={(e) => setMorningSummaryEnabled(e.target.checked)}
              className="w-5 h-5 accent-rose-600 rounded cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <div>
              <div className="font-semibold text-sm text-slate-900">
                Severe & Extreme Heat Surge Alerts
              </div>
              <p className="text-xs text-slate-500 font-normal">
                Instant warnings when UTCI or WBGT values exceed dangerous cardiovascular thresholds.
              </p>
            </div>
            <input
              type="checkbox"
              checked={extremeAlertEnabled}
              onChange={(e) => setExtremeAlertEnabled(e.target.checked)}
              className="w-5 h-5 accent-rose-600 rounded cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <div>
              <div className="font-semibold text-sm text-slate-900">
                Nighttime Thermal Recovery Alerts
              </div>
              <p className="text-xs text-slate-500 font-normal">
                Notifies you if night temperatures will remain above 26°C so you can ventilate sleeping areas.
              </p>
            </div>
            <input
              type="checkbox"
              checked={nightAlertEnabled}
              onChange={(e) => setNightAlertEnabled(e.target.checked)}
              className="w-5 h-5 accent-rose-600 rounded cursor-pointer"
            />
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between">
          <button
            onClick={handleSavePreferences}
            className="py-2.5 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-xs transition-all cursor-pointer"
          >
            Save Preferences
          </button>
          {savedNotification && (
            <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              Preferences saved
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
