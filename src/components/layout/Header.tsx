/**
 * Main Application Header - HeatShield AI
 * Visual Identity: Clean Light Blue + White (#2563EB, #EFF6FF, #F7FAFC, #FFFFFF)
 * 
 * PRIMARY NAVIGATION:
 * Home | Heat Forecast | Heat Map | Plan My Day | Nearby | Alerts | More (Dropdown)
 * 
 * MOBILE NAVIGATION:
 * Fixed bottom bar: Home | Forecast | Map | Plan My Day | More (opens drawer)
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Flame,
  Calendar,
  Compass,
  Clock,
  MapPin,
  Bell,
  MoreHorizontal,
  Activity,
  ShieldCheck,
  HeartHandshake,
  TrendingUp,
  Moon,
  History,
  User,
  Sparkles,
  AlertOctagon,
  Bookmark,
  Cpu,
  ChevronDown,
  X,
  RefreshCw,
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { UserLocation } from '../../types/weather';

interface HeaderProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
  activeLocation: UserLocation | null;
  onChangeLocationClick: () => void;
  onRefreshClick?: () => void;
  isRefreshing?: boolean;
  alertCount?: number;
  currentUser?: FirebaseUser | null;
  onOpenAuth?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  activeLocation,
  onChangeLocationClick,
  onRefreshClick,
  isRefreshing = false,
  alertCount = 0,
  currentUser,
  onOpenAuth,
}) => {
  const [isMoreOpen, setIsMoreOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const primaryTabs = [
    { id: 'home', label: 'Home', icon: Flame },
    { id: 'forecast', label: 'Heat Forecast', icon: Calendar },
    { id: 'map', label: 'Heat Map', icon: Compass },
    { id: 'plan', label: 'Plan My Day', icon: Clock },
    { id: 'nearby', label: 'Nearby', icon: MapPin },
    { id: 'alerts', label: 'Alerts', icon: Bell, badge: alertCount },
  ];

  const moreCategories = [
    {
      title: 'Health & Safety',
      items: [
        { id: 'body', label: 'Heat & Your Body', desc: 'How heat affects human organs', icon: Activity },
        { id: 'safety', label: 'Safety Guide', desc: 'Practical home, work & sun tips', icon: ShieldCheck },
        { id: 'care', label: 'Who Needs Extra Care', desc: 'Seniors, children & workers', icon: HeartHandshake },
        { id: 'emergency', label: 'Emergency Help', desc: 'First aid & emergency numbers', icon: AlertOctagon, highlight: true },
      ],
    },
    {
      title: 'Analysis & Trends',
      items: [
        { id: 'trend', label: 'Heat Trend', desc: 'Is heat increasing or easing?', icon: TrendingUp },
        { id: 'recovery', label: 'Night Recovery', desc: 'Sleep & nocturnal cooling break', icon: Moon },
        { id: 'insights', label: 'Key Insights', desc: 'Real calculated daily takeaways', icon: Sparkles },
        { id: 'history', label: 'Your Heat History', desc: 'Logged observations over time', icon: History },
      ],
    },
    {
      title: 'Account & Settings',
      items: [
        { id: 'saved', label: 'Saved Places', desc: 'Home, office & family places', icon: Bookmark },
        { id: 'my-profile', label: 'My Heat Profile', desc: 'Customize lifestyle routine', icon: User },
        { id: 'science', label: 'Data & Science', desc: 'WBGT, UTCI & weather streams', icon: Cpu },
        { id: 'profile', label: 'Account Profile', desc: 'Sign out & user settings', icon: User },
      ],
    },
  ];

  const handleTabClick = (tabId: string) => {
    onSelectTab(tabId);
    setIsMoreOpen(false);
  };

  const isMoreActive = moreCategories.some((cat) =>
    cat.items.some((item) => item.id === activeTab)
  );

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#DCE6F2] shadow-xs">
        {/* Top Navbar Row */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
          {/* Brand Logo & Tagline */}
          <div
            onClick={() => handleTabClick('home')}
            className="flex items-center gap-2.5 cursor-pointer select-none"
          >
            <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <div className="text-base font-semibold tracking-tight text-[#172033] flex items-center gap-1.5">
                <span>HeatShield</span>
                <span className="text-blue-600 text-xs px-1.5 py-0.5 rounded-md bg-blue-50 font-semibold border border-blue-100">
                  AI
                </span>
              </div>
              <p className="text-[11px] text-[#64748B] hidden sm:block font-normal">
                Know the heat. Stay safe.
              </p>
            </div>
          </div>

          {/* Location Badge & Refresh Control */}
          <div className="flex items-center gap-2">
            {activeLocation && (
              <button
                id="header-location-btn"
                onClick={onChangeLocationClick}
                className="px-2.5 py-1.5 rounded-xl bg-[#EFF6FF] hover:bg-blue-100/80 border border-[#DCE6F2] text-[#172033] text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer max-w-[170px] sm:max-w-xs truncate"
                title="Change location"
              >
                <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span className="truncate">{activeLocation.locationName}</span>
                <span className="text-[10px] text-[#64748B] font-normal hidden sm:inline">
                  Change
                </span>
              </button>
            )}

            {onRefreshClick && (
              <button
                onClick={onRefreshClick}
                disabled={isRefreshing}
                className="p-1.5 rounded-xl bg-white border border-[#DCE6F2] hover:bg-slate-50 text-[#64748B] transition-all cursor-pointer disabled:opacity-50"
                title="Refresh weather data"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-blue-600' : ''}`} />
              </button>
            )}

            {currentUser ? (
              <button
                id="header-user-btn"
                onClick={() => onSelectTab('profile')}
                className="p-1.5 px-2.5 rounded-xl bg-white border border-[#DCE6F2] hover:bg-slate-50 text-[#172033] text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer"
                title="View Profile"
              >
                <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
                  {currentUser.email ? currentUser.email[0].toUpperCase() : 'U'}
                </div>
                <span className="hidden sm:inline text-xs truncate max-w-[90px]">
                  {currentUser.displayName || currentUser.email?.split('@')[0] || 'Account'}
                </span>
              </button>
            ) : (
              <button
                id="header-signin-btn"
                onClick={onOpenAuth}
                className="py-1.5 px-2.5 rounded-xl bg-white hover:bg-blue-50 border border-[#DCE6F2] text-blue-700 text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                title="Sign in to save places"
              >
                <User className="w-3.5 h-3.5 text-blue-600" />
                <span className="hidden sm:inline text-xs">Sign In</span>
              </button>
            )}
          </div>
        </div>

        {/* Primary Desktop Navigation Bar */}
        <div className="border-t border-[#DCE6F2] bg-[#F7FAFC]">
          <div className="max-w-4xl mx-auto px-4 flex items-center justify-between gap-1 py-1 overflow-x-auto scrollbar-none">
            <div className="flex items-center gap-1">
              {primaryTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`nav-tab-${tab.id}`}
                    onClick={() => handleTabClick(tab.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs whitespace-nowrap flex items-center gap-1.5 transition-all cursor-pointer relative ${
                      isActive
                        ? 'bg-blue-600 text-white font-medium shadow-2xs'
                        : 'text-[#64748B] hover:text-[#172033] hover:bg-white font-medium'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-[#64748B]'}`} />
                    <span>{tab.label}</span>
                    {tab.badge && tab.badge > 0 ? (
                      <span className="w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {/* Desktop "More" Dropdown Trigger */}
            <div className="relative" ref={dropdownRef}>
              <button
                id="nav-tab-more"
                onClick={() => setIsMoreOpen(!isMoreOpen)}
                className={`px-3 py-1.5 rounded-xl text-xs whitespace-nowrap flex items-center gap-1.5 transition-all cursor-pointer ${
                  isMoreActive
                    ? 'bg-blue-50 text-blue-700 font-medium border border-blue-200'
                    : 'text-[#64748B] hover:text-[#172033] hover:bg-white font-medium'
                }`}
              >
                <MoreHorizontal className="w-3.5 h-3.5" />
                <span>More</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${isMoreOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Desktop Dropdown Flyout */}
              {isMoreOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-[#DCE6F2] shadow-lg p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
                    {moreCategories.map((cat, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="text-[10px] font-medium text-[#64748B] uppercase tracking-wider px-2 pt-1">
                          {cat.title}
                        </div>
                        <div className="grid grid-cols-1 gap-1">
                          {cat.items.map((item) => {
                            const Icon = item.icon;
                            const isActive = activeTab === item.id;
                            return (
                              <button
                                key={item.id}
                                onClick={() => handleTabClick(item.id)}
                                className={`w-full p-2 rounded-xl text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                                  isActive
                                    ? 'bg-blue-50 border border-blue-200 text-blue-900'
                                    : 'hover:bg-slate-50 text-[#172033]'
                                }`}
                              >
                                <div
                                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                                    item.highlight
                                      ? 'bg-rose-50 text-rose-600'
                                      : isActive
                                      ? 'bg-blue-600 text-white'
                                      : 'bg-slate-100 text-[#64748B]'
                                  }`}
                                >
                                  <Icon className="w-3.5 h-3.5" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="text-xs font-semibold">{item.label}</div>
                                  <div className="text-[11px] text-[#64748B] font-normal truncate">
                                    {item.desc}
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar (Fixed for thumb reach) */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#DCE6F2] py-1.5 px-3 flex items-center justify-around shadow-lg">
        {[
          { id: 'home', label: 'Home', icon: Flame },
          { id: 'forecast', label: 'Forecast', icon: Calendar },
          { id: 'map', label: 'Map', icon: Compass },
          { id: 'plan', label: 'Plan Day', icon: Clock },
          { id: 'more_mobile', label: 'More', icon: MoreHorizontal, isDrawer: true },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.isDrawer ? isMoreActive || isMoreOpen : activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => {
                if (tab.isDrawer) {
                  setIsMoreOpen(true);
                } else {
                  handleTabClick(tab.id);
                }
              }}
              className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl transition-all cursor-pointer ${
                isActive ? 'text-blue-600 font-semibold' : 'text-[#64748B] font-normal'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                  isActive ? 'bg-blue-50 text-blue-600' : 'text-[#64748B]'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-[10px]">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Mobile Full "More" Drawer Modal */}
      {isMoreOpen && (
        <div className="sm:hidden fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex flex-col justify-end">
          <div className="bg-white rounded-t-3xl border-t border-[#DCE6F2] p-5 max-h-[85vh] overflow-y-auto space-y-4 shadow-2xl animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="font-semibold text-base text-[#172033]">
                All Features & Guides
              </div>
              <button
                onClick={() => setIsMoreOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              {moreCategories.map((cat, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">
                    {cat.title}
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {cat.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => handleTabClick(item.id)}
                          className={`w-full p-2.5 rounded-2xl text-left flex items-center gap-3 transition-all cursor-pointer border ${
                            isActive
                              ? 'bg-blue-50 border-blue-200 text-blue-900'
                              : 'bg-[#F7FAFC] border-slate-100 text-[#172033]'
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                              item.highlight
                                ? 'bg-rose-100 text-rose-700'
                                : isActive
                                ? 'bg-blue-600 text-white'
                                : 'bg-white text-blue-600 shadow-2xs'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-semibold">{item.label}</div>
                            <div className="text-[11px] text-[#64748B] font-normal">
                              {item.desc}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
