/**
 * HeatShield AI - Settings Screen
 * User preferences: Temperature unit (°C/°F), location permissions, alert notifications, language, data & privacy
 */

import React, { useState } from 'react';
import {
  Settings,
  Thermometer,
  Bell,
  MapPin,
  Globe,
  Shield,
  Trash2,
  Check,
  LogOut,
  User,
  Info,
  ExternalLink,
} from 'lucide-react';
import { UserLocation, UserProfileData } from '../../types/weather';
import { User as FirebaseUser } from 'firebase/auth';

interface SettingsViewProps {
  tempUnit: 'C' | 'F';
  onToggleTempUnit: (unit: 'C' | 'F') => void;
  activeLocation: UserLocation | null;
  onChangeLocation: () => void;
  currentUser: FirebaseUser | null;
  userProfile: UserProfileData | null;
  onSignOut: () => void;
  onOpenAuth: () => void;
  onOpenDataScience: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  tempUnit,
  onToggleTempUnit,
  activeLocation,
  onChangeLocation,
  currentUser,
  userProfile,
  onSignOut,
  onOpenAuth,
  onOpenDataScience,
}) => {
  const [alertsEnabled, setAlertsEnabled] = useState<boolean>(() => {
    return localStorage.getItem('heatshield_alerts_enabled') !== 'false';
  });
  const [nightAlertsEnabled, setNightAlertsEnabled] = useState<boolean>(() => {
    return localStorage.getItem('heatshield_night_alerts') !== 'false';
  });
  const [selectedLanguage, setSelectedLanguage] = useState<string>('English');
  const [clearSuccess, setClearSuccess] = useState<boolean>(false);

  const handleToggleAlerts = (val: boolean) => {
    setAlertsEnabled(val);
    localStorage.setItem('heatshield_alerts_enabled', String(val));
  };

  const handleToggleNightAlerts = (val: boolean) => {
    setNightAlertsEnabled(val);
    localStorage.setItem('heatshield_night_alerts', String(val));
  };

  const handleClearCache = () => {
    try {
      localStorage.removeItem('heatshield_history_log');
      localStorage.removeItem('heatshield_saved_places');
      setClearSuccess(true);
      setTimeout(() => setClearSuccess(false), 3000);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 pb-20 sm:pb-12">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2.5 text-blue-600 mb-1">
          <Settings className="w-5 h-5" />
          <span className="text-xs font-semibold uppercase tracking-wider">Preferences & Configuration</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#172033] tracking-tight">
          Settings
        </h1>
        <p className="text-sm text-[#64748B] mt-1 font-normal">
          Customize temperature units, notification thresholds, location preferences, and privacy controls.
        </p>
      </div>

      <div className="space-y-5">
        {/* 1. Unit Preferences */}
        <div className="bg-white rounded-2xl border border-[#DCE6F2] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <Thermometer className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#172033]">Temperature Unit</h2>
              <p className="text-xs text-[#64748B]">Select the display unit for temperatures and heat indexes across the app.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 max-w-md">
            <button
              onClick={() => onToggleTempUnit('C')}
              className={`p-3.5 rounded-xl border font-medium text-sm transition-all flex items-center justify-between cursor-pointer ${
                tempUnit === 'C'
                  ? 'bg-blue-50/80 border-blue-500 text-blue-700 shadow-2xs'
                  : 'bg-white border-[#DCE6F2] text-[#172033] hover:bg-slate-50'
              }`}
            >
              <div>
                <div className="font-semibold">Celsius (°C)</div>
                <div className="text-[11px] text-[#64748B]">Metric standard</div>
              </div>
              {tempUnit === 'C' && <Check className="w-4 h-4 text-blue-600" />}
            </button>

            <button
              onClick={() => onToggleTempUnit('F')}
              className={`p-3.5 rounded-xl border font-medium text-sm transition-all flex items-center justify-between cursor-pointer ${
                tempUnit === 'F'
                  ? 'bg-blue-50/80 border-blue-500 text-blue-700 shadow-2xs'
                  : 'bg-white border-[#DCE6F2] text-[#172033] hover:bg-slate-50'
              }`}
            >
              <div>
                <div className="font-semibold">Fahrenheit (°F)</div>
                <div className="text-[11px] text-[#64748B]">Imperial standard</div>
              </div>
              {tempUnit === 'F' && <Check className="w-4 h-4 text-blue-600" />}
            </button>
          </div>
        </div>

        {/* 2. Location Settings */}
        <div className="bg-white rounded-2xl border border-[#DCE6F2] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#172033]">Location & GPS Settings</h2>
                <p className="text-xs text-[#64748B]">Manage active location detection and geographic accuracy.</p>
              </div>
            </div>

            <button
              onClick={onChangeLocation}
              className="py-2 px-3.5 rounded-xl bg-blue-50 border border-blue-200 hover:bg-blue-100 text-xs font-semibold text-blue-700 transition-colors cursor-pointer"
            >
              Change Location
            </button>
          </div>

          <div className="bg-[#F7FAFC] rounded-xl p-4 border border-[#DCE6F2] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#64748B]">Current Selected Location</span>
              <span className="font-semibold text-[#172033]">{activeLocation?.locationName || 'None'}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#64748B]">Detection Source</span>
              <span className="text-[#172033] font-medium capitalize">{activeLocation?.source === 'gps' ? 'Live Device GPS' : activeLocation?.source || 'Manual Search'}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#64748B]">Coordinates</span>
              <span className="text-[#64748B] font-mono">{activeLocation ? `${activeLocation.latitude.toFixed(4)}°N, ${activeLocation.longitude.toFixed(4)}°E` : '—'}</span>
            </div>
          </div>
        </div>

        {/* 3. Heat Alerts & Notifications */}
        <div className="bg-white rounded-2xl border border-[#DCE6F2] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#172033]">Heat Alerts & Advisory Notifications</h2>
              <p className="text-xs text-[#64748B]">Control automatic notifications for dangerous thermal spikes and poor night recovery.</p>
            </div>
          </div>

          <div className="divide-y divide-[#DCE6F2] pt-1">
            <div className="py-3 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-[#172033]">High & Extreme Heat Alerts</div>
                <div className="text-xs text-[#64748B]">Warn when calculated Heat Index exceeds 41°C or Risk Level reaches High.</div>
              </div>
              <button
                onClick={() => handleToggleAlerts(!alertsEnabled)}
                className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                  alertsEnabled ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-xs absolute top-0.5 transition-transform ${
                    alertsEnabled ? 'left-6.5' : 'left-0.5'
                  }`}
                />
              </button>
            </div>

            <div className="py-3 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-[#172033]">Nighttime Recovery Alerts</div>
                <div className="text-xs text-[#64748B]">Alert when nocturnal temperatures stay above 26°C with limited body cooling.</div>
              </div>
              <button
                onClick={() => handleToggleNightAlerts(!nightAlertsEnabled)}
                className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                  nightAlertsEnabled ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-xs absolute top-0.5 transition-transform ${
                    nightAlertsEnabled ? 'left-6.5' : 'left-0.5'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* 4. Language Selection */}
        <div className="bg-white rounded-2xl border border-[#DCE6F2] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#172033]">Language / भाषा</h2>
              <p className="text-xs text-[#64748B]">Select application language for advisories and safety guides.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            {['English', 'Hindi (हिंदी)', 'Telugu (తెలుగు)', 'Spanish (Español)'].map((lang) => (
              <button
                key={lang}
                onClick={() => setSelectedLanguage(lang)}
                className={`p-3 rounded-xl border text-xs font-medium transition-all text-left cursor-pointer ${
                  selectedLanguage === lang
                    ? 'bg-blue-50 border-blue-500 text-blue-700 font-semibold shadow-2xs'
                    : 'bg-[#F7FAFC] border-[#DCE6F2] text-[#172033] hover:bg-slate-100'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        {/* 5. Account & Cloud Sync */}
        <div className="bg-white rounded-2xl border border-[#DCE6F2] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#172033]">Account & Cloud Sync</h2>
              <p className="text-xs text-[#64748B]">Sync saved locations, routine profiles, and history securely with Firebase.</p>
            </div>
          </div>

          {currentUser ? (
            <div className="bg-[#F7FAFC] rounded-xl p-4 border border-[#DCE6F2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-[#172033]">{userProfile?.displayName || currentUser.email || 'Authenticated User'}</div>
                <div className="text-[11px] text-[#64748B]">{currentUser.email} • Firebase Cloud Active</div>
              </div>
              <button
                onClick={onSignOut}
                className="py-2 px-3.5 rounded-xl bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="bg-[#EFF6FF] rounded-xl p-4 border border-[#DCE6F2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-blue-900">Signed in as Guest (Local Mode)</div>
                <div className="text-[11px] text-blue-700">Sign in to sync your saved places and profile across all devices.</div>
              </div>
              <button
                onClick={onOpenAuth}
                className="py-2 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors shadow-xs self-start sm:self-auto cursor-pointer"
              >
                Sign In / Register
              </button>
            </div>
          )}
        </div>

        {/* 6. Data & Privacy */}
        <div className="bg-white rounded-2xl border border-[#DCE6F2] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#172033]">Data & Privacy</h2>
              <p className="text-xs text-[#64748B]">HeatShield AI never sells your data. GPS queries are resolved anonymously.</p>
            </div>
          </div>

          <div className="text-xs text-[#64748B] leading-relaxed">
            All meteorological analyses use open science methodologies (NOAA Heat Index, Liljegren WBGT, COST Action 730 UTCI) with real data from Open-Meteo and OpenStreetMap.
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={handleClearCache}
              className="py-2 px-3.5 rounded-xl bg-white border border-[#DCE6F2] hover:bg-slate-50 text-xs font-medium text-[#172033] flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 text-slate-500" />
              <span>Clear Cached Local History</span>
            </button>

            <button
              onClick={onOpenDataScience}
              className="py-2 px-3.5 rounded-xl bg-blue-50 border border-blue-200 hover:bg-blue-100 text-xs font-medium text-blue-700 flex items-center gap-1.5 cursor-pointer"
            >
              <Info className="w-3.5 h-3.5" />
              <span>View Science & Methodology</span>
            </button>
          </div>

          {clearSuccess && (
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>Local cache and temporary place records successfully cleared.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
