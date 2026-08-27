/**
 * HeatShield AI - Full Height Desktop Sidebar & Mobile Navigation Drawer
 * Visual Style: Clean Light Blue + White (#2563EB, #EFF6FF, #F7FAFC, #FFFFFF, #172033)
 */

import React from 'react';
import {
  House,
  Calendar,
  Map,
  Clock,
  MapPin,
  Bell,
  Sparkles,
  Heart,
  Shield,
  Users,
  TrendingUp,
  History,
  User,
  Bookmark,
  Cpu,
  Settings,
  HelpCircle,
  PhoneCall,
  Flame,
  X,
  ChevronRight,
  Sun,
} from 'lucide-react';
import { UserLocation, CompleteWeatherData } from '../../types/weather';
import { User as FirebaseUser } from 'firebase/auth';

interface SidebarProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
  alertCount?: number;
  weatherData?: CompleteWeatherData | null;
  isOpenOnMobile?: boolean;
  onCloseMobile?: () => void;
  currentUser?: FirebaseUser | null;
  onOpenAuth?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  alertCount = 0,
  weatherData,
  isOpenOnMobile = false,
  onCloseMobile,
  currentUser,
  onOpenAuth,
}) => {
  const primaryNavItems = [
    { id: 'home', label: 'Home', icon: House, subtitle: 'Current heat risk & summary' },
    { id: 'forecast', label: 'Heat Forecast', icon: Calendar, subtitle: 'Next 5 days & hourly risk' },
    { id: 'map', label: 'Heat Map', icon: Map, subtitle: 'Interactive regional risk map' },
    { id: 'plan', label: 'Plan My Day', icon: Clock, subtitle: 'Morning, afternoon, evening windows' },
    { id: 'nearby', label: 'Nearby', icon: MapPin, subtitle: 'Cooling centers & hydration' },
    { id: 'alerts', label: 'Alerts', icon: Bell, subtitle: 'Active heat advisories', badge: alertCount },
    { id: 'insights', label: 'Insights', icon: Sparkles, subtitle: 'Calculated data takeaways' },
    { id: 'health', label: 'Health & Heat', icon: Heart, subtitle: 'How heat affects human organs' },
    { id: 'safety', label: 'Safety Guide', icon: Shield, subtitle: 'Hydration & outdoor protection' },
    { id: 'care', label: 'Who Needs Care?', icon: Users, subtitle: 'Seniors, children, workers' },
    { id: 'trend', label: 'Heat Trend', icon: TrendingUp, subtitle: 'Building vs easing patterns' },
    { id: 'history', label: 'Heat History', icon: History, subtitle: 'Logged daily observations' },
    { id: 'my-profile', label: 'My Heat Profile', icon: User, subtitle: 'Routine & vulnerability factors' },
    { id: 'saved', label: 'Saved Places', icon: Bookmark, subtitle: 'Home, office, family homes' },
    { id: 'science', label: 'Data & Science', icon: Cpu, subtitle: 'WBGT, UTCI & methodology' },
  ];

  const bottomNavItems = [
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'help', label: 'Help & Support', icon: HelpCircle },
    { id: 'emergency', label: 'Emergency Help', icon: PhoneCall, highlight: true },
  ];

  const handleItemClick = (id: string) => {
    onSelectTab(id);
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  const navContent = (
    <div className="flex flex-col h-full bg-white text-[#172033]">
      {/* Brand Header */}
      <div className="p-4 sm:p-5 border-b border-[#DCE6F2] flex items-center justify-between">
        <button
          onClick={() => handleItemClick('home')}
          className="flex items-center gap-3 text-left group cursor-pointer"
        >
          {/* Logo Badge: Shield + Flame */}
          <div className="relative w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs group-hover:bg-blue-700 transition-colors">
            <Shield className="w-6 h-6 text-white" />
            <Flame className="w-3.5 h-3.5 text-amber-300 absolute inset-0 m-auto mt-2" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-base text-[#172033] tracking-tight">HeatShield</span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 uppercase">
                AI
              </span>
            </div>
            <p className="text-[11px] text-[#64748B] font-normal leading-tight">
              Know the heat. Stay safe.
            </p>
          </div>
        </button>

        {/* Close Button on Mobile Drawer */}
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="p-1.5 rounded-xl text-[#64748B] hover:bg-slate-100 lg:hidden cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Quick Live Heat Status Pill if data available */}
      {weatherData && weatherData.analysis && (
        <div className="px-4 py-2.5 bg-[#EFF6FF] border-b border-[#DCE6F2]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-[#172033] font-medium">
              <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: weatherData.analysis.dotColor }} />
              <span className="truncate max-w-[120px]">{weatherData.location.city || weatherData.location.locationName.split(',')[0]}</span>
            </div>
            <div
              className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: weatherData.analysis.badgeBg,
                color: weatherData.analysis.badgeColor,
              }}
            >
              {weatherData.analysis.riskLevel} Risk
            </div>
          </div>
          <div className="text-[11px] text-[#64748B] mt-0.5 flex items-center justify-between">
            <span>{Math.round(weatherData.current.temperature)}°C (Feels {Math.round(weatherData.current.apparentTemperature)}°C)</span>
            <span className="text-[10px]">Peak: {weatherData.analysis.worstPeriod}</span>
          </div>
        </div>
      )}

      {/* Primary Scrollable Navigation List */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1 custom-scrollbar">
        <div className="text-[10px] font-semibold text-[#64748B] uppercase tracking-wider px-3 py-1.5">
          Main Features
        </div>

        {primaryNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id || (item.id === 'health' && activeTab === 'body');

          return (
            <button
              key={item.id}
              onClick={() => handleItemClick(item.id === 'health' ? 'body' : item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left font-medium text-xs sm:text-sm transition-all cursor-pointer group ${
                isActive
                  ? 'bg-blue-600 text-white shadow-xs font-semibold'
                  : 'text-[#172033] hover:bg-[#EFF6FF] hover:text-blue-700'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-105 ${
                  isActive ? 'text-white' : 'text-[#64748B] group-hover:text-blue-600'
                }`}
              />
              <span className="flex-1 truncate">{item.label}</span>

              {/* Alert Badge */}
              {item.badge !== undefined && item.badge > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isActive ? 'bg-white text-blue-700' : 'bg-rose-600 text-white'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Fixed Navigation: Settings, Help & Emergency */}
      <div className="p-3 border-t border-[#DCE6F2] space-y-1 bg-[#F7FAFC]">
        {bottomNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          if (item.highlight) {
            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-rose-600 text-white'
                    : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0 text-rose-600" />
                <span className="flex-1 truncate">{item.label}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-200/60 text-rose-800 font-bold">
                  SOS
                </span>
              </button>
            );
          }

          return (
            <button
              key={item.id}
              onClick={() => handleItemClick(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-blue-600 text-white font-semibold'
                  : 'text-[#172033] hover:bg-[#EFF6FF] hover:text-blue-700'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? 'text-white' : 'text-[#64748B]'
                }`}
              />
              <span className="flex-1 truncate">{item.label}</span>
            </button>
          );
        })}

        {/* User Account / Sign In Status */}
        <div className="pt-2 border-t border-[#DCE6F2] flex items-center justify-between px-1">
          {currentUser ? (
            <button
              onClick={() => handleItemClick('settings')}
              className="flex items-center gap-2 text-xs text-[#172033] hover:text-blue-600 text-left truncate cursor-pointer"
            >
              <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-[10px]">
                {currentUser.email ? currentUser.email[0].toUpperCase() : 'U'}
              </div>
              <span className="truncate text-xs font-medium max-w-[130px]">
                {currentUser.email?.split('@')[0]}
              </span>
            </button>
          ) : (
            <button
              onClick={onOpenAuth}
              className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1.5 cursor-pointer py-1 px-2 rounded-lg hover:bg-blue-50"
            >
              <User className="w-3.5 h-3.5" />
              <span>Sign In / Sync</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-68 lg:shrink-0 lg:h-screen lg:sticky lg:top-0 border-r border-[#DCE6F2] shadow-xs z-30">
        {navContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isOpenOnMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 max-w-[85vw] h-full bg-white shadow-xl z-10 flex flex-col">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};
