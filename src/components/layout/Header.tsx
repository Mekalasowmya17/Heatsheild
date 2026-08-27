/**
 * HeatShield AI - Global Application Header & Mobile Navigation
 * Full-width top bar with Global Location Selector, Weather Indicators, and Mobile Bottom Navigation
 */

import React from 'react';
import {
  MapPin,
  RefreshCw,
  Menu,
  User as UserIcon,
  Bell,
  Calendar,
  House,
  Map,
  Clock,
  Grid,
  Shield,
  Flame,
  ArrowRight,
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { CompleteWeatherData, UserLocation } from '../../types/weather';

interface HeaderProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
  activeLocation: UserLocation | null;
  onChangeLocationClick: () => void;
  onRefreshClick?: () => void;
  isRefreshing?: boolean;
  alertCount?: number;
  weatherData?: CompleteWeatherData | null;
  currentUser?: FirebaseUser | null;
  onOpenAuth?: () => void;
  onOpenMobileMenu: () => void;
  tempUnit?: 'C' | 'F';
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  activeLocation,
  onChangeLocationClick,
  onRefreshClick,
  isRefreshing = false,
  alertCount = 0,
  weatherData,
  currentUser,
  onOpenAuth,
  onOpenMobileMenu,
  tempUnit = 'C',
}) => {
  // Format real update time
  const formatUpdateTime = (date?: Date) => {
    if (!date) return 'Updated recently';
    try {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'Updated recently';
    }
  };

  const convertTemp = (tempC?: number) => {
    if (tempC == null) return null;
    if (tempUnit === 'F') {
      return Math.round((tempC * 9) / 5 + 32);
    }
    return Math.round(tempC);
  };

  const currentTemp = convertTemp(weatherData?.current?.temperature);
  const feelsLike = convertTemp(weatherData?.current?.apparentTemperature);

  return (
    <>
      {/* Top Global Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#DCE6F2] shadow-2xs">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          {/* Left Side: Mobile Menu Button + Location Selector */}
          <div className="flex items-center gap-3 min-w-0">
            {/* Mobile Hamburger Button */}
            <button
              onClick={onOpenMobileMenu}
              className="p-2 rounded-xl border border-[#DCE6F2] bg-white text-[#172033] hover:bg-slate-50 lg:hidden cursor-pointer shrink-0"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Mobile Brand (visible only on mobile) */}
            <button
              onClick={() => onSelectTab('home')}
              className="flex items-center gap-2 lg:hidden cursor-pointer shrink-0"
            >
              <div className="relative w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-2xs">
                <Shield className="w-5 h-5 text-white" />
                <Flame className="w-2.5 h-2.5 text-amber-300 absolute inset-0 m-auto mt-1.5" />
              </div>
            </button>

            {/* Global Selected Location Display */}
            {activeLocation ? (
              <div
                onClick={onChangeLocationClick}
                className="flex items-center gap-2.5 py-1.5 px-3 rounded-xl bg-[#EFF6FF] hover:bg-blue-100/70 border border-blue-200/80 transition-all cursor-pointer group min-w-0"
                title="Click to Change Location"
              >
                <div className="p-1 rounded-lg bg-blue-600 text-white shrink-0">
                  <MapPin className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0 text-left">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs sm:text-sm font-bold text-[#172033] truncate group-hover:text-blue-700">
                      {activeLocation.locality || activeLocation.locationName}
                    </span>
                    {activeLocation.district && (
                      <span className="text-xs text-[#64748B] hidden md:inline truncate">
                        ({activeLocation.district})
                      </span>
                    )}
                    <span className="text-[10px] font-semibold text-blue-600 uppercase tracking-wider hidden sm:inline ml-0.5">
                      Change
                    </span>
                  </div>
                  <div className="text-[11px] text-[#64748B] flex items-center gap-1.5 truncate">
                    <span className={activeLocation.source === 'gps' ? 'text-emerald-700 font-semibold flex items-center gap-1' : ''}>
                      {activeLocation.source === 'gps' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />}
                      {activeLocation.source === 'gps'
                        ? 'Live GPS Location'
                        : activeLocation.source === 'map'
                        ? 'Selected on Map'
                        : activeLocation.source === 'search'
                        ? 'Search Location'
                        : 'Saved Location'}
                    </span>
                    <span>•</span>
                    <span>
                      Updated {formatUpdateTime(weatherData?.current?.updatedAt)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={onChangeLocationClick}
                className="py-1.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Select Location</span>
              </button>
            )}
          </div>

          {/* Right Side: Quick Atmospheric Data + Refresh + Alerts + Auth */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Quick Live Atmospheric Pill */}
            {weatherData && currentTemp != null && (
              <div className="hidden md:flex items-center gap-3 px-3 py-1.5 bg-[#F7FAFC] border border-[#DCE6F2] rounded-xl text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-[#172033] text-sm">
                    {currentTemp}°{tempUnit}
                  </span>
                  <span className="text-[#64748B] text-[11px]">
                    Feels {feelsLike}°{tempUnit}
                  </span>
                </div>

                {weatherData.analysis && (
                  <div
                    className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: weatherData.analysis.badgeBg,
                      color: weatherData.analysis.badgeColor,
                    }}
                  >
                    {weatherData.analysis.riskLevel}
                  </div>
                )}
              </div>
            )}

            {/* Refresh Weather Data Button */}
            {onRefreshClick && (
              <button
                id="header-refresh-btn"
                onClick={onRefreshClick}
                disabled={isRefreshing}
                className="p-2 rounded-xl bg-white border border-[#DCE6F2] hover:bg-slate-50 text-[#64748B] hover:text-blue-600 transition-all cursor-pointer disabled:opacity-50"
                title="Refresh Real Weather Data"
              >
                <RefreshCw
                  className={`w-4 h-4 ${
                    isRefreshing ? 'animate-spin text-blue-600' : ''
                  }`}
                />
              </button>
            )}

            {/* Quick Alerts Button */}
            <button
              id="header-alerts-btn"
              onClick={() => onSelectTab('alerts')}
              className={`p-2 rounded-xl border transition-all cursor-pointer relative ${
                activeTab === 'alerts'
                  ? 'bg-blue-50 border-blue-300 text-blue-700'
                  : 'bg-white border-[#DCE6F2] text-[#64748B] hover:bg-slate-50'
              }`}
              title="Heat Alerts"
            >
              <Bell className="w-4 h-4" />
              {alertCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 text-white rounded-full text-[9px] font-bold flex items-center justify-center">
                  {alertCount}
                </span>
              )}
            </button>

            {/* User Account / Sign In */}
            {currentUser ? (
              <button
                onClick={() => onSelectTab('settings')}
                className="p-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100 transition-all cursor-pointer"
                title="User Settings"
              >
                <UserIcon className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={onOpenAuth}
                className="py-1.5 px-3 rounded-xl bg-white border border-[#DCE6F2] hover:bg-slate-50 text-xs font-semibold text-[#172033] transition-all cursor-pointer hidden sm:flex items-center gap-1.5"
              >
                <UserIcon className="w-3.5 h-3.5 text-blue-600" />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar (Screens < lg) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/98 backdrop-blur-md border-t border-[#DCE6F2] px-2 py-1.5 flex items-center justify-around lg:hidden shadow-lg">
        <button
          onClick={() => onSelectTab('home')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all cursor-pointer ${
            activeTab === 'home'
              ? 'text-blue-600 font-semibold'
              : 'text-[#64748B] hover:text-[#172033]'
          }`}
        >
          <House className="w-5 h-5" />
          <span className="text-[10px]">Home</span>
        </button>

        <button
          onClick={() => onSelectTab('forecast')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all cursor-pointer ${
            activeTab === 'forecast'
              ? 'text-blue-600 font-semibold'
              : 'text-[#64748B] hover:text-[#172033]'
          }`}
        >
          <Calendar className="w-5 h-5" />
          <span className="text-[10px]">Forecast</span>
        </button>

        <button
          onClick={() => onSelectTab('map')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all cursor-pointer ${
            activeTab === 'map'
              ? 'text-blue-600 font-semibold'
              : 'text-[#64748B] hover:text-[#172033]'
          }`}
        >
          <Map className="w-5 h-5" />
          <span className="text-[10px]">Map</span>
        </button>

        <button
          onClick={() => onSelectTab('plan')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all cursor-pointer ${
            activeTab === 'plan'
              ? 'text-blue-600 font-semibold'
              : 'text-[#64748B] hover:text-[#172033]'
          }`}
        >
          <Clock className="w-5 h-5" />
          <span className="text-[10px]">Plan</span>
        </button>

        <button
          onClick={onOpenMobileMenu}
          className="flex flex-col items-center gap-1 py-1 px-3 rounded-xl text-[#64748B] hover:text-[#172033] transition-all cursor-pointer"
        >
          <Grid className="w-5 h-5" />
          <span className="text-[10px]">More</span>
        </button>
      </nav>
    </>
  );
};
