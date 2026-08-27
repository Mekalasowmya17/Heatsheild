/**
 * HeatShield AI - Main Application Component
 * 
 * Strict GPS-First Location Architecture
 * "KNOW THE HEAT. STAY SAFE."
 * SINGLE SOURCE OF TRUTH: (latitude, longitude) → Real Weather API → Physiological Heat Stress Model
 */

import React, { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import { auth } from './lib/firebase';
import {
  getUserProfile,
  initializeUserProfile,
  saveUserActiveLocation,
  addSavedLocation,
  removeSavedLocation,
} from './services/userService';
import { fetchRealWeather, reverseGeocode } from './services/openMeteoService';
import { saveHeatRecord } from './services/historyService';
import { CompleteWeatherData, SavedLocationItem, UserLocation, UserProfileData } from './types/weather';

// Layout & Core Screens
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { AuthScreen } from './components/auth/AuthScreen';
import { HumanHeatHomeView } from './components/home/HumanHeatHomeView';
import { HeatForecastView } from './components/forecast/HeatForecastView';
import { HeatMapView } from './components/map/HeatMapView';
import { PlanMyDayView } from './components/plan/PlanMyDayView';
import { SavedLocationsView } from './components/saved/SavedLocationsView';
import { NearbyCoolingHelpView } from './components/nearby/NearbyCoolingHelpView';
import { HeatAlertsView } from './components/alerts/HeatAlertsView';
import { HeatAndBodyView } from './components/body/HeatAndBodyView';
import { SafetyGuideView } from './components/safety/SafetyGuideView';
import { WhoNeedsCareView } from './components/care/WhoNeedsCareView';
import { HeatTrendView } from './components/trend/HeatTrendView';
import { NightRecoveryView } from './components/recovery/NightRecoveryView';
import { HeatHistoryView } from './components/history/HeatHistoryView';
import { PersonalHeatProfileView } from './components/myprofile/PersonalHeatProfileView';
import { RealHeatInsightsView } from './components/insights/RealHeatInsightsView';
import { EmergencyHelpView } from './components/emergency/EmergencyHelpView';
import { DataAndScienceView } from './components/science/DataAndScienceView';
import { UserProfileView } from './components/profile/UserProfileView';
import { SettingsView } from './components/settings/SettingsView';
import { HelpView } from './components/help/HelpView';

// Modals & Icons
import { LocationSetupModal } from './components/location/LocationSetupModal';
import { DataAndScienceModal } from './components/help/DataAndScienceModal';
import { X, Navigation, Search, MapPin, AlertCircle, Shield, Compass, Loader2 } from 'lucide-react';

export function App() {
  // Authentication State
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(true);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);

  // User Profile & Location State (NO DEFAULT HARDCODED LOCATION)
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null);
  const [activeLocation, setActiveLocation] = useState<UserLocation | null>(() => {
    try {
      const cached = localStorage.getItem('heatshield_active_loc');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed.latitude === 'number' && typeof parsed.longitude === 'number') {
          return parsed;
        }
      }
    } catch (e) {}
    return null;
  });
  const [gpsError, setGpsError] = useState<'PERMISSION_DENIED' | 'POSITION_UNAVAILABLE' | 'TIMEOUT' | 'UNKNOWN' | null>(null);

  const [savedLocations, setSavedLocations] = useState<SavedLocationItem[]>(() => {
    try {
      const cached = localStorage.getItem('heatshield_saved_places');
      if (cached) return JSON.parse(cached);
    } catch (e) {}
    return [];
  });

  // Navigation & UI State
  const [activeTab, setActiveTab] = useState<string>('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [showLocationModal, setShowLocationModal] = useState<boolean>(false);
  const [isOnboardingLocation, setIsOnboardingLocation] = useState<boolean>(false);
  const [showDataScienceModal, setShowDataScienceModal] = useState<boolean>(false);

  // User preferences
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>(() => {
    return (localStorage.getItem('heatshield_temp_unit') as 'C' | 'F') || 'C';
  });

  // Weather Data State (100% Real Open-Meteo Data)
  const [weatherData, setWeatherData] = useState<CompleteWeatherData | null>(null);
  const [isLoadingWeather, setIsLoadingWeather] = useState<boolean>(false);
  const [isRefreshingWeather, setIsRefreshingWeather] = useState<boolean>(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  // 1. Listen for Firebase Auth State Changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          let profile = await getUserProfile(user.uid);
          if (!profile) {
            await initializeUserProfile(user.uid, user.email);
            profile = await getUserProfile(user.uid);
          }
          setUserProfile(profile);

          if (profile?.selectedLocation && !activeLocation) {
            // Only use saved location if no live GPS was acquired in current session
            setActiveLocation(profile.selectedLocation);
            localStorage.setItem('heatshield_active_loc', JSON.stringify(profile.selectedLocation));
          }
          if (profile?.savedLocations) {
            setSavedLocations(profile.savedLocations);
            localStorage.setItem('heatshield_saved_places', JSON.stringify(profile.savedLocations));
          }
        } catch (err) {
          console.error('Error loading user profile on auth change:', err);
        }
      } else {
        setUserProfile(null);
      }
      setAuthChecking(false);
    });

    return () => unsubscribe();
  }, []);

  // 2. Fetch Real Weather Data whenever activeLocation changes
  const loadWeatherData = useCallback(
    async (loc: UserLocation, isManualRefresh = false) => {
      if (isManualRefresh) {
        setIsRefreshingWeather(true);
      } else {
        setIsLoadingWeather(true);
      }
      setWeatherError(null);

      try {
        const data = await fetchRealWeather(loc.latitude, loc.longitude, loc);
        setWeatherData(data);

        // Record real daily observation to history
        if (data.analysis && data.daily.length > 0) {
          saveHeatRecord({
            date: data.daily[0].date,
            locationName: loc.locality || loc.locationName,
            latitude: loc.latitude,
            longitude: loc.longitude,
            maxTemperature: data.daily[0].temperatureMax,
            minTemperature: data.daily[0].temperatureMin,
            maxApparentTemperature: data.daily[0].apparentTemperatureMax,
            riskLevel: data.analysis.riskLevel,
          });
        }
      } catch (err: any) {
        console.error('Error fetching real weather:', err);
        setWeatherError(
          'Unable to retrieve real meteorological stream. Please check your connection and tap refresh.'
        );
      } finally {
        setIsLoadingWeather(false);
        setIsRefreshingWeather(false);
      }
    },
    []
  );

  // Load weather when activeLocation changes
  useEffect(() => {
    if (activeLocation) {
      loadWeatherData(activeLocation);
    } else {
      setWeatherData(null);
    }
  }, [activeLocation, loadWeatherData]);

  // Request live GPS coordinates directly with High Accuracy
  const requestGpsLocation = useCallback(async () => {
    if (!navigator.geolocation) {
      console.warn('[HeatShield Location] Geolocation is not supported by your browser.');
      setGpsError('POSITION_UNAVAILABLE');
      setShowLocationModal(true);
      return;
    }

    setIsLoadingWeather(true);
    setGpsError(null);
    setWeatherData(null); // Clear previous weather to ensure no old data is shown
    console.log('[HeatShield Location] GPS permission: requesting...');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        console.log('[HeatShield Location] GPS permission: granted');
        console.log('[HeatShield Location] Latitude:', latitude);
        console.log('[HeatShield Location] Longitude:', longitude);
        console.log('[HeatShield Location] Accuracy (m):', accuracy);

        try {
          const geoInfo = await reverseGeocode(latitude, longitude);
          const newLocation: UserLocation = {
            latitude,
            longitude,
            locationName: geoInfo.locationName,
            locality: geoInfo.locality,
            district: geoInfo.district,
            mandal: geoInfo.mandal,
            subdistrict: geoInfo.subdistrict,
            city: geoInfo.city,
            state: geoInfo.state,
            country: geoInfo.country || 'India',
            accuracy,
            source: 'gps',
            timestamp: new Date().toISOString(),
          };

          setActiveLocation(newLocation);
          setShowLocationModal(false);
          setIsOnboardingLocation(false);
          setGpsError(null);

          try {
            localStorage.setItem('heatshield_active_loc', JSON.stringify(newLocation));
          } catch (e) {}

          if (currentUser) {
            await saveUserActiveLocation(currentUser.uid, newLocation);
          }
        } catch (err) {
          console.error('[HeatShield Location] Error reverse geocoding GPS coordinates:', err);
          const fallbackLocation: UserLocation = {
            latitude,
            longitude,
            locationName: `${latitude.toFixed(5)}°, ${longitude.toFixed(5)}°`,
            locality: `${latitude.toFixed(5)}°, ${longitude.toFixed(5)}°`,
            city: 'Live GPS Coordinates',
            country: 'India',
            accuracy,
            source: 'gps',
            timestamp: new Date().toISOString(),
          };
          setActiveLocation(fallbackLocation);
          setShowLocationModal(false);
          setIsOnboardingLocation(false);
          setGpsError(null);
        } finally {
          setIsLoadingWeather(false);
        }
      },
      (error) => {
        console.warn('[HeatShield Location] GPS error:', error);
        setIsLoadingWeather(false);
        if (error.code === error.PERMISSION_DENIED) {
          setGpsError('PERMISSION_DENIED');
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setGpsError('POSITION_UNAVAILABLE');
        } else if (error.code === error.TIMEOUT) {
          setGpsError('TIMEOUT');
        } else {
          setGpsError('UNKNOWN');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  }, [currentUser]);

  // If user opens the app and has no active location stored, show onboarding modal
  useEffect(() => {
    try {
      const cached = localStorage.getItem('heatshield_active_loc');
      if (!cached) {
        setIsOnboardingLocation(true);
        setShowLocationModal(true);
      }
    } catch (e) {}
  }, []);

  // 3. Handle Location Selected from Search or Map
  const handleLocationSelected = async (newLocation: UserLocation) => {
    setActiveLocation(newLocation);
    setShowLocationModal(false);
    setIsOnboardingLocation(false);

    try {
      localStorage.setItem('heatshield_active_loc', JSON.stringify(newLocation));
    } catch (e) {}

    if (currentUser) {
      await saveUserActiveLocation(currentUser.uid, newLocation);
    }
  };

  // 4. Handle Saving / Bookmarking a Location
  const handleSaveLocationBookmark = async () => {
    if (!activeLocation) return;

    const newItem: SavedLocationItem = {
      id: `${activeLocation.latitude.toFixed(4)}_${activeLocation.longitude.toFixed(4)}`,
      locationName: activeLocation.locality || activeLocation.locationName,
      locality: activeLocation.locality,
      district: activeLocation.district,
      latitude: activeLocation.latitude,
      longitude: activeLocation.longitude,
      state: activeLocation.state,
      country: activeLocation.country,
      addedAt: new Date().toISOString(),
    };

    const alreadyExists = savedLocations.some((s) => s.id === newItem.id);
    if (alreadyExists) return;

    const updated = [newItem, ...savedLocations];
    setSavedLocations(updated);
    try {
      localStorage.setItem('heatshield_saved_places', JSON.stringify(updated));
    } catch (e) {}

    if (currentUser) {
      await addSavedLocation(currentUser.uid, newItem);
    }
  };

  // 5. Select from Saved Locations List
  const handleSelectSavedLocation = (item: SavedLocationItem) => {
    const loc: UserLocation = {
      latitude: item.latitude,
      longitude: item.longitude,
      locationName: item.locationName,
      locality: item.locality || item.locationName,
      district: item.district,
      city: item.locality || item.locationName.split(',')[0],
      state: item.state,
      country: item.country,
      source: 'saved',
      timestamp: new Date().toISOString(),
    };
    handleLocationSelected(loc);
    setActiveTab('home');
  };

  // Remove Saved Location
  const handleRemoveSavedLocation = async (item: SavedLocationItem) => {
    const updated = savedLocations.filter((s) => s.id !== item.id);
    setSavedLocations(updated);
    try {
      localStorage.setItem('heatshield_saved_places', JSON.stringify(updated));
    } catch (e) {}
    if (currentUser) {
      await removeSavedLocation(currentUser.uid, item);
    }
  };

  // 6. Handle Sign Out
  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
      setUserProfile(null);
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  // Check if current location is bookmarked
  const isCurrentLocationBookmarked =
    activeLocation &&
    savedLocations.some(
      (s) =>
        Math.abs(s.latitude - activeLocation.latitude) < 0.005 &&
        Math.abs(s.longitude - activeLocation.longitude) < 0.005
    );

  // Check count of active high-risk alerts
  const alertCount =
    weatherData?.analysis?.riskLevel === 'Extreme' ||
    weatherData?.analysis?.riskLevel === 'Very High' ||
    weatherData?.analysis?.riskLevel === 'High'
      ? 1
      : 0;

  return (
    <div className="min-h-screen bg-[#F7FAFC] text-[#172033] font-sans flex selection:bg-blue-600 selection:text-white">
      {/* Desktop Full-Height Sidebar & Mobile Navigation Drawer */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setIsMobileMenuOpen(false);
        }}
        alertCount={alertCount}
        isOpenOnMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        currentUser={currentUser}
        onOpenAuth={() => setShowAuthModal(true)}
      />

      {/* Main Full-Width Application Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Application Header */}
        <Header
          activeTab={activeTab}
          onSelectTab={(tab) => setActiveTab(tab)}
          activeLocation={activeLocation}
          weatherData={weatherData}
          onChangeLocationClick={() => {
            setIsOnboardingLocation(false);
            setShowLocationModal(true);
          }}
          onRefreshClick={activeLocation ? () => loadWeatherData(activeLocation, true) : undefined}
          isRefreshing={isRefreshingWeather}
          alertCount={alertCount}
          currentUser={currentUser}
          onOpenAuth={() => setShowAuthModal(true)}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          tempUnit={tempUnit}
        />

        {/* Main Content View Switcher */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-12">
          {/* If no location is selected yet, show clean dedicated prompt */}
          {!activeLocation && (
            <div className="max-w-xl mx-auto my-8 p-6 sm:p-8 bg-white rounded-3xl border border-[#DCE6F2] shadow-xs text-center space-y-6">
              <div className="w-16 h-16 rounded-3xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 mx-auto shadow-xs">
                <Compass className={`w-8 h-8 ${isLoadingWeather ? 'animate-spin' : 'animate-pulse'}`} />
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-xs font-bold">
                  <Shield className="w-3.5 h-3.5 text-blue-600" />
                  <span>KNOW THE HEAT. STAY SAFE.</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#172033]">
                  {gpsError === 'PERMISSION_DENIED'
                    ? 'Location access is disabled.'
                    : gpsError === 'TIMEOUT'
                    ? 'Location detection timed out. Please try again.'
                    : gpsError === 'POSITION_UNAVAILABLE'
                    ? 'We couldn’t detect your current location.'
                    : 'Location not detected'}
                </h2>
                <p className="text-xs sm:text-sm text-[#64748B] max-w-md mx-auto">
                  {gpsError === 'PERMISSION_DENIED'
                    ? 'Location access is disabled in your browser. Enable location permissions or select your place manually.'
                    : gpsError === 'TIMEOUT'
                    ? 'The GPS signal took too long to respond. Tap Try Again or search for your location.'
                    : gpsError === 'POSITION_UNAVAILABLE'
                    ? 'Unable to acquire satellite GPS fix from your device. Please try again or search your locality.'
                    : 'HeatShield requires your location coordinates to compute real human physiological heat stress, WBGT, and thermal recovery.'}
                </p>
              </div>

              <div className="space-y-2.5 pt-2 max-w-sm mx-auto">
                <button
                  id="btn-onboarding-use-gps"
                  onClick={() => {
                    setGpsError(null);
                    requestGpsLocation();
                  }}
                  disabled={isLoadingWeather}
                  className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isLoadingWeather ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Acquiring High-Accuracy GPS...</span>
                    </>
                  ) : (
                    <>
                      <Navigation className="w-4 h-4" />
                      <span>{gpsError ? 'Try Again' : 'Use My Current Location'}</span>
                    </>
                  )}
                </button>

                <button
                  id="btn-onboarding-search-manual"
                  onClick={() => {
                    setIsOnboardingLocation(false);
                    setShowLocationModal(true);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 border border-[#DCE6F2] text-[#172033] font-semibold text-xs transition-colors cursor-pointer"
                >
                  Search Location
                </button>

                <button
                  id="btn-onboarding-map-manual"
                  onClick={() => {
                    setIsOnboardingLocation(false);
                    setShowLocationModal(true);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 border border-[#DCE6F2] text-[#172033] font-semibold text-xs transition-colors cursor-pointer"
                >
                  Choose on Map
                </button>
              </div>

              <div className="pt-2 text-[11px] text-[#94A3B8] border-t border-slate-100 flex items-center justify-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-blue-600" />
                <span>No hardcoded or approximate city fallbacks. 100% genuine GPS & meteorological stream.</span>
              </div>
            </div>
          )}

          {/* 1. Home */}
          {activeLocation && activeTab === 'home' && (
            <HumanHeatHomeView
              weatherData={weatherData}
              isLoading={isLoadingWeather}
              isRefreshing={isRefreshingWeather}
              error={weatherError}
              onRefresh={() => loadWeatherData(activeLocation, true)}
              onChangeLocation={() => {
                setIsOnboardingLocation(false);
                setShowLocationModal(true);
              }}
              onRequestGps={requestGpsLocation}
              onNavigateToForecast={() => setActiveTab('forecast')}
              onNavigateToMap={() => setActiveTab('map')}
              onNavigateToPlan={() => setActiveTab('plan')}
              onSaveLocationBookmark={handleSaveLocationBookmark}
              isBookmarked={!!isCurrentLocationBookmarked}
              onOpenDataScience={() => setActiveTab('science')}
              tempUnit={tempUnit}
            />
          )}

          {/* 2. Heat Forecast */}
          {activeLocation && activeTab === 'forecast' && (
            <HeatForecastView
              weatherData={weatherData}
              onChangeLocation={() => {
                setIsOnboardingLocation(false);
                setShowLocationModal(true);
              }}
              tempUnit={tempUnit}
            />
          )}

          {/* 3. Heat Map */}
          {activeLocation && activeTab === 'map' && (
            <HeatMapView
              weatherData={weatherData}
              onSelectLocation={handleLocationSelected}
            />
          )}

          {/* 4. Plan My Day */}
          {activeLocation && activeTab === 'plan' && (
            <PlanMyDayView
              weatherData={weatherData}
              onNavigateToForecast={() => setActiveTab('forecast')}
              onNavigateToSafety={() => setActiveTab('safety')}
            />
          )}

          {/* 5. Nearby Cooling & Emergency Care */}
          {activeLocation && activeTab === 'nearby' && (
            <NearbyCoolingHelpView weatherData={weatherData} />
          )}

          {/* 6. Alerts */}
          {activeLocation && activeTab === 'alerts' && (
            <HeatAlertsView weatherData={weatherData} />
          )}

          {/* 7. Heat & Your Body */}
          {activeTab === 'body' && (
            <HeatAndBodyView
              onNavigateToEmergency={() => setActiveTab('emergency')}
            />
          )}

          {/* 8. Safety Guide */}
          {activeTab === 'safety' && (
            <SafetyGuideView weatherData={weatherData} />
          )}

          {/* 9. Who Needs Extra Care */}
          {activeTab === 'care' && (
            <WhoNeedsCareView weatherData={weatherData} />
          )}

          {/* 10. Heat Trend */}
          {activeLocation && activeTab === 'trend' && (
            <HeatTrendView
              weatherData={weatherData}
              onNavigateToForecast={() => setActiveTab('forecast')}
            />
          )}

          {/* 11. Night Recovery */}
          {activeLocation && activeTab === 'recovery' && (
            <NightRecoveryView weatherData={weatherData} />
          )}

          {/* 12. Your Heat History */}
          {activeLocation && activeTab === 'history' && (
            <HeatHistoryView weatherData={weatherData} />
          )}

          {/* 13. My Heat Profile */}
          {activeTab === 'my-profile' && (
            <PersonalHeatProfileView />
          )}

          {/* 14. Key Insights */}
          {activeLocation && activeTab === 'insights' && (
            <RealHeatInsightsView
              weatherData={weatherData}
              onNavigateToPlan={() => setActiveTab('plan')}
            />
          )}

          {/* 15. Emergency Help */}
          {activeTab === 'emergency' && (
            <EmergencyHelpView />
          )}

          {/* 16. Saved Places */}
          {activeTab === 'saved' && (
            <SavedLocationsView
              savedLocations={savedLocations}
              activeLocation={activeLocation}
              onSelectSavedLocation={handleSelectSavedLocation}
              onRemoveSavedLocation={handleRemoveSavedLocation}
              onAddNewLocation={() => {
                setIsOnboardingLocation(false);
                setShowLocationModal(true);
              }}
            />
          )}

          {/* 17. Data & Science */}
          {activeTab === 'science' && (
            <DataAndScienceView weatherData={weatherData} />
          )}

          {/* 18. Account Profile */}
          {activeTab === 'profile' && (
            <UserProfileView
              userProfile={userProfile}
              activeLocation={activeLocation}
              onSignOut={handleSignOut}
              onChangeLocation={() => {
                setIsOnboardingLocation(false);
                setShowLocationModal(true);
              }}
              onOpenDataScience={() => setActiveTab('science')}
            />
          )}

          {/* 19. Settings */}
          {activeTab === 'settings' && (
            <SettingsView
              activeLocation={activeLocation}
              onChangeLocation={() => {
                setIsOnboardingLocation(false);
                setShowLocationModal(true);
              }}
              onNavigateToPlaces={() => setActiveTab('saved')}
            />
          )}

          {/* 20. Help & Support */}
          {activeTab === 'help' && (
            <HelpView
              onNavigateToEmergency={() => setActiveTab('emergency')}
              onNavigateToScience={() => setActiveTab('science')}
            />
          )}
        </main>

        {/* Clean Light Footer */}
        <footer className="border-t border-[#DCE6F2] bg-white py-6 px-4 text-center text-xs text-[#64748B] space-y-1">
          <div className="font-semibold text-[#172033]">
            HeatShield AI — Know the heat. Stay safe.
          </div>
          <div className="text-[11px] text-[#64748B]">
            Public Heat Health Intelligence • Powered by 100% Real Open-Meteo & OpenStreetMap Geographic Streams
          </div>
        </footer>
      </div>

      {/* Auth Modal (if user wants to log in or sync places) */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative w-full max-w-md">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <AuthScreen
              onAuthSuccess={() => setShowAuthModal(false)}
              onSkip={() => setShowAuthModal(false)}
            />
          </div>
        </div>
      )}

      {/* Location Setup / Change Location Modal */}
      <LocationSetupModal
        isOpen={showLocationModal}
        isOnboarding={isOnboardingLocation}
        currentLocation={activeLocation}
        onLocationSelected={handleLocationSelected}
        onClose={() => {
          setShowLocationModal(false);
          setIsOnboardingLocation(false);
        }}
      />

      {/* Data & Science Modal */}
      {showDataScienceModal && (
        <DataAndScienceModal
          isOpen={showDataScienceModal}
          onClose={() => setShowDataScienceModal(false)}
          weatherData={weatherData}
        />
      )}
    </div>
  );
}

export default App;
