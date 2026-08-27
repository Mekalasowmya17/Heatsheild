/**
 * Location Setup & Selection Modal
 * Strict GPS-First Architecture with Exact Coordinate Reverse-Geocoding
 */

import React, { useState } from 'react';
import {
  MapPin,
  Navigation,
  Search,
  Map,
  X,
  Loader2,
  AlertCircle,
  Shield,
  Compass,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { GeocodingResult, UserLocation } from '../../types/weather';
import { reverseGeocode, searchLocations } from '../../services/openMeteoService';
import { InteractiveLocationMap } from './InteractiveLocationMap';

interface LocationSetupModalProps {
  isOpen: boolean;
  isOnboarding?: boolean;
  currentLocation?: UserLocation | null;
  onLocationSelected: (location: UserLocation) => void;
  onClose?: () => void;
}

type GpsErrorState = 'PERMISSION_DENIED' | 'POSITION_UNAVAILABLE' | 'TIMEOUT' | 'UNKNOWN' | null;

export const LocationSetupModal: React.FC<LocationSetupModalProps> = ({
  isOpen,
  isOnboarding = false,
  currentLocation,
  onLocationSelected,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'gps' | 'search' | 'map'>('gps');
  const [isDetectingGPS, setIsDetectingGPS] = useState(false);
  const [gpsErrorType, setGpsErrorType] = useState<GpsErrorState>(null);
  const [detectedLocationPreview, setDetectedLocationPreview] = useState<UserLocation | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GeocodingResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  if (!isOpen) return null;

  // Real Geolocation flow with High Accuracy
  const handleDetectGPS = () => {
    setGpsErrorType(null);
    setDetectedLocationPreview(null);

    if (!navigator.geolocation) {
      setGpsErrorType('POSITION_UNAVAILABLE');
      console.warn('[HeatShield Location] Geolocation API not supported by browser');
      return;
    }

    setIsDetectingGPS(true);
    console.log('[HeatShield Location] GPS permission: requesting...');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          console.log('[HeatShield Location] GPS permission: granted');
          console.log('[HeatShield Location] Latitude:', lat);
          console.log('[HeatShield Location] Longitude:', lng);

          const place = await reverseGeocode(lat, lng);

          const loc: UserLocation = {
            latitude: lat,
            longitude: lng,
            locationName: place.locationName,
            locality: place.locality,
            district: place.district,
            mandal: place.mandal,
            subdistrict: place.subdistrict,
            city: place.city,
            state: place.state,
            country: place.country || 'India',
            accuracy: position.coords.accuracy,
            source: 'gps',
            timestamp: new Date().toISOString(),
          };

          setIsDetectingGPS(false);
          setDetectedLocationPreview(loc);

          // Complete selection
          onLocationSelected(loc);
        } catch (err) {
          console.error('[HeatShield Location] Error reverse geocoding GPS coordinates:', err);
          const loc: UserLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            locationName: `${position.coords.latitude.toFixed(4)}°N, ${position.coords.longitude.toFixed(4)}°E`,
            locality: 'Live GPS Location',
            city: 'Live GPS Coordinates',
            country: 'India',
            accuracy: position.coords.accuracy,
            source: 'gps',
            timestamp: new Date().toISOString(),
          };
          setIsDetectingGPS(false);
          onLocationSelected(loc);
        }
      },
      (error) => {
        setIsDetectingGPS(false);
        console.warn('[HeatShield Location] GPS permission or detection error:', error);

        if (error.code === error.PERMISSION_DENIED) {
          console.log('[HeatShield Location] GPS permission: denied');
          setGpsErrorType('PERMISSION_DENIED');
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setGpsErrorType('POSITION_UNAVAILABLE');
        } else if (error.code === error.TIMEOUT) {
          setGpsErrorType('TIMEOUT');
        } else {
          setGpsErrorType('UNKNOWN');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0, // Always request fresh GPS fix
      }
    );
  };

  // Search input handler
  const handleSearchChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);

    if (val.trim().length >= 2) {
      setIsSearching(true);
      try {
        const results = await searchLocations(val);
        setSearchResults(results);
      } catch (err) {
        console.error('[HeatShield Location] Search error:', err);
      } finally {
        setIsSearching(false);
      }
    } else {
      setSearchResults([]);
    }
  };

  const handleSelectSearchResult = (item: GeocodingResult) => {
    const loc: UserLocation = {
      latitude: item.latitude,
      longitude: item.longitude,
      locationName: item.name,
      locality: item.name,
      district: item.admin2 || item.admin1,
      city: item.name,
      state: item.admin1,
      country: item.country || 'India',
      source: 'search',
      timestamp: new Date().toISOString(),
    };
    onLocationSelected(loc);
  };

  const handleSelectFromMap = (location: UserLocation) => {
    onLocationSelected(location);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-[#DCE6F2] w-full max-w-lg overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-[#DCE6F2] flex items-start justify-between gap-3 bg-[#F8FAFC]">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#172033]">
                Allow HeatShield to use your location
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5 font-normal">
                Know the heat. Stay safe. We calculate exact physiological heat stress for your precise coordinates.
              </p>
            </div>
          </div>

          {!isOnboarding && onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-[#DCE6F2] bg-[#F1F5F9] p-1.5 gap-1">
          <button
            id="tab-location-gps"
            onClick={() => setActiveTab('gps')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'gps'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-[#64748B] hover:text-[#172033]'
            }`}
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Use Current Location</span>
          </button>

          <button
            id="tab-location-search"
            onClick={() => setActiveTab('search')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'search'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-[#64748B] hover:text-[#172033]'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search Location</span>
          </button>

          <button
            id="tab-location-map"
            onClick={() => setActiveTab('map')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'map'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-[#64748B] hover:text-[#172033]'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            <span>Choose on Map</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          {/* TAB 1: GPS Live Detection */}
          {activeTab === 'gps' && (
            <div className="space-y-4">
              {/* Primary GPS Prompt Box */}
              {!gpsErrorType && (
                <div className="bg-gradient-to-b from-blue-50/70 to-white border border-blue-200/80 rounded-2xl p-6 text-center space-y-4 shadow-xs">
                  <div className="w-14 h-14 bg-blue-600 rounded-2xl shadow-md mx-auto flex items-center justify-center text-white">
                    <Compass className={`w-7 h-7 ${isDetectingGPS ? 'animate-spin' : ''}`} />
                  </div>

                  <div>
                    <h3 className="font-bold text-[#172033] text-base">
                      Exact Location First
                    </h3>
                    <p className="text-xs text-[#64748B] mt-1 max-w-sm mx-auto">
                      HeatShield uses your real device GPS coordinates (<span className="font-mono">latitude, longitude</span>) to query high-resolution meteorological models for heat index, wet-bulb globe temperature, and night recovery.
                    </p>
                  </div>

                  <div className="pt-2 space-y-2">
                    <button
                      id="btn-use-my-location-primary"
                      onClick={handleDetectGPS}
                      disabled={isDetectingGPS}
                      className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {isDetectingGPS ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Acquiring High-Accuracy GPS...</span>
                        </>
                      ) : (
                        <>
                          <Navigation className="w-4 h-4" />
                          <span>Use My Current Location</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('search')}
                      className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 border border-[#DCE6F2] text-[#172033] font-semibold text-xs transition-colors cursor-pointer"
                    >
                      Choose Location Manually
                    </button>
                  </div>
                </div>
              )}

              {/* ERROR STATE: PERMISSION_DENIED */}
              {gpsErrorType === 'PERMISSION_DENIED' && (
                <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-left space-y-3.5">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-amber-100 text-amber-700 shrink-0">
                      <AlertCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-amber-900 text-sm">
                        Location access is turned off.
                      </h4>
                      <p className="text-xs text-amber-800 mt-1">
                        Please grant location permission in your browser or device settings to enable automatic GPS tracking, or select your location manually.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      onClick={handleDetectGPS}
                      className="py-2 px-3.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Allow Location (Try Again)</span>
                    </button>
                    <button
                      onClick={() => setActiveTab('search')}
                      className="py-2 px-3.5 rounded-xl bg-white hover:bg-slate-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Search className="w-3.5 h-3.5" />
                      <span>Search Manually</span>
                    </button>
                    <button
                      onClick={() => setActiveTab('map')}
                      className="py-2 px-3.5 rounded-xl bg-white hover:bg-slate-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Map className="w-3.5 h-3.5" />
                      <span>Choose on Map</span>
                    </button>
                  </div>
                </div>
              )}

              {/* ERROR STATE: POSITION_UNAVAILABLE or TIMEOUT */}
              {(gpsErrorType === 'POSITION_UNAVAILABLE' || gpsErrorType === 'TIMEOUT' || gpsErrorType === 'UNKNOWN') && (
                <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 text-left space-y-3.5">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-rose-100 text-rose-700 shrink-0">
                      <AlertCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-rose-900 text-sm">
                        {gpsErrorType === 'POSITION_UNAVAILABLE'
                          ? 'Your device location could not be detected.'
                          : 'We couldn’t detect your location.'}
                      </h4>
                      <p className="text-xs text-rose-800 mt-1">
                        Please check that location services / GPS are enabled and try again, or search for your locality directly.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      onClick={handleDetectGPS}
                      className="py-2 px-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Try Again</span>
                    </button>
                    <button
                      onClick={() => setActiveTab('search')}
                      className="py-2 px-3.5 rounded-xl bg-white hover:bg-slate-50 border border-rose-200 text-rose-900 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Search className="w-3.5 h-3.5" />
                      <span>Search Manually</span>
                    </button>
                    <button
                      onClick={() => setActiveTab('map')}
                      className="py-2 px-3.5 rounded-xl bg-white hover:bg-slate-50 border border-rose-200 text-rose-900 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Map className="w-3.5 h-3.5" />
                      <span>Choose on Map</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Current Active Location Info if any */}
              {currentLocation && (
                <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#DCE6F2] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-blue-600" />
                    <div>
                      <span className="text-[#64748B]">Currently active: </span>
                      <span className="font-semibold text-[#172033]">{currentLocation.locationName}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-[#64748B]">
                    {currentLocation.latitude.toFixed(3)}°, {currentLocation.longitude.toFixed(3)}°
                  </span>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Search by Name */}
          {activeTab === 'search' && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="location-search-main-input"
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={handleSearchChange}
                  placeholder="Type village, locality, town, or city name..."
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-[#DCE6F2] bg-[#F7FAFC] text-xs sm:text-sm font-normal focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                />
                {isSearching && (
                  <Loader2 className="w-4 h-4 text-blue-600 animate-spin absolute right-3.5 top-1/2 -translate-y-1/2" />
                )}
              </div>

              {/* Search Results */}
              {searchResults.length > 0 ? (
                <div className="border border-[#DCE6F2] rounded-2xl overflow-hidden divide-y divide-[#DCE6F2] shadow-2xs bg-white">
                  {searchResults.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleSelectSearchResult(item)}
                      className="w-full text-left px-4 py-3 hover:bg-[#EFF6FF] flex items-start gap-3 transition-colors cursor-pointer group"
                    >
                      <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600 shrink-0 mt-0.5 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-xs sm:text-sm text-[#172033] group-hover:text-blue-700">
                          {item.name}
                        </div>
                        <div className="text-[11px] text-[#64748B] truncate mt-0.5">
                          {item.display_name}
                        </div>
                        <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                          Lat: {item.latitude.toFixed(4)}°, Lon: {item.longitude.toFixed(4)}°
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : searchQuery.trim().length >= 2 && !isSearching ? (
                <div className="text-center py-8 text-xs text-[#64748B]">
                  No places found for &ldquo;{searchQuery}&rdquo;. Try typing the mandal, district, or town name, or use the Interactive Map.
                </div>
              ) : (
                <div className="text-center py-6 text-xs text-[#64748B] space-y-2">
                  <p>Type any location name across India or the world to fetch real-time atmospheric data.</p>
                  <p className="text-[11px] text-slate-400">Selected coordinates will drive all heat stress computations.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Interactive Leaflet Map */}
          {activeTab === 'map' && (
            <div className="space-y-3">
              <p className="text-xs text-[#64748B]">
                Tap anywhere on the map to pin your exact location. The coordinates will be reverse-geocoded to recognize the locality.
              </p>
              <InteractiveLocationMap
                initialLatitude={currentLocation?.latitude || 20.5937}
                initialLongitude={currentLocation?.longitude || 78.9629}
                onLocationSelect={handleSelectFromMap}
                onCancel={onClose}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
