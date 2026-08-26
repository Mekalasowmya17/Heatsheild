/**
 * HeatShield AI - Human Heat-Health Application
 * Core Philosophy: "WEATHER IS THE INPUT. HUMAN HEALTH IMPACT IS THE PRODUCT."
 * 
 * Target User: General Public
 * Visual Style: Clean Light Blue + White (#2563EB, #EFF6FF, #F7FAFC, #FFFFFF, #172033)
 */

import React, { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import { auth } from './lib/firebase';
import {
  CompleteWeatherData,
  SavedLocationItem,
  UserLocation,
  UserProfileData,
} from './types/weather';
import { fetchRealWeather } from './services/openMeteoService';
import {
  getUserProfile,
  initializeUserProfile,
  saveUserActiveLocation,
  addSavedLocation,
  removeSavedLocation,
} from './services/userService';
import { saveHeatRecord } from './services/historyService';

// Public Feature Views
import { AuthScreen } from './components/auth/AuthScreen';
import { Header } from './components/layout/Header';
import { HumanHeatHomeView } from './components/home/HumanHeatHomeView';
import { HeatForecastView } from './components/forecast/HeatForecastView';
import { HeatMapView } from './components/map/HeatMapView';
import { PlanMyDayView } from './components/plan/PlanMyDayView';
import { NearbyCoolingHelpView } from './components/nearby/NearbyCoolingHelpView';
import { HeatAlertsView } from './components/alerts/HeatAlertsView';
import { SavedLocationsView } from './components/saved/SavedLocationsView';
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

// Modals
import { LocationSetupModal } from './components/location/LocationSetupModal';
import { DataAndScienceModal } from './components/help/DataAndScienceModal';
import { Flame, X } from 'lucide-react';

const DEFAULT_INITIAL_LOCATION: UserLocation = {
  latitude: 17.385,
  longitude: 78.4867,
  locationName: 'Hyderabad, Telangana, India',
  city: 'Hyderabad',
  state: 'Telangana',
  country: 'India',
  source: 'search',
  timestamp: new Date().toISOString(),
};

export function App() {
  // Authentication State
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(true);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);

  // User Profile & Location State
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null);
  const [activeLocation, setActiveLocation] = useState<UserLocation>(() => {
    try {
      const cached = localStorage.getItem('heatshield_active_loc');
      if (cached) return JSON.parse(cached);
    } catch (e) {}
    return DEFAULT_INITIAL_LOCATION;
  });
  const [savedLocations, setSavedLocations] = useState<SavedLocationItem[]>(() => {
    try {
      const cached = localStorage.getItem('heatshield_saved_places');
      if (cached) return JSON.parse(cached);
    } catch (e) {}
    return [];
  });

  // Navigation Tabs (Public-friendly names)
  const [activeTab, setActiveTab] = useState<string>('home');
  const [showLocationModal, setShowLocationModal] = useState<boolean>(false);
  const [isOnboardingLocation, setIsOnboardingLocation] = useState<boolean>(false);
  const [showDataScienceModal, setShowDataScienceModal] = useState<boolean>(false);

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

          if (profile?.selectedLocation) {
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
            locationName: loc.locationName,
            latitude: loc.latitude,
            longitude: loc.longitude,
            maxTemperature: data.daily[0].temperatureMax,
            minTemperature: data.daily[0].temperatureMin,
            maxApparentTemperature: data.daily[0].apparentTemperatureMax,
            riskLevel: data.analysis.riskLevel,
          });
        }
      } catch (err: any) {
        console.error('Open-Meteo Weather Fetch Error:', err);
        setWeatherError('Weather information is temporarily unavailable. Please try again.');
      } finally {
        setIsLoadingWeather(false);
        setIsRefreshingWeather(false);
      }
    },
    []
  );

  useEffect(() => {
    if (activeLocation) {
      loadWeatherData(activeLocation);
    }
  }, [activeLocation, loadWeatherData]);

  // 3. Auto-refresh weather every 15 minutes
  useEffect(() => {
    if (!activeLocation) return;
    const interval = setInterval(() => {
      loadWeatherData(activeLocation, true);
    }, 15 * 60 * 1000);

    return () => clearInterval(interval);
  }, [activeLocation, loadWeatherData]);

  // 4. Handle Location Selection
  const handleLocationSelected = async (newLocation: UserLocation) => {
    setActiveLocation(newLocation);
    try {
      localStorage.setItem('heatshield_active_loc', JSON.stringify(newLocation));
    } catch (e) {}
    setShowLocationModal(false);
    setIsOnboardingLocation(false);

    if (currentUser) {
      try {
        await saveUserActiveLocation(currentUser.uid, newLocation);
      } catch (err) {
        console.error('Failed to persist location to Firestore:', err);
      }
    }
  };

  // 5. Handle Bookmarking Places
  const handleSaveLocationBookmark = async (loc: UserLocation) => {
    const newItem: SavedLocationItem = {
      id: `${loc.latitude.toFixed(4)}_${loc.longitude.toFixed(4)}_${Date.now()}`,
      latitude: loc.latitude,
      longitude: loc.longitude,
      locationName: loc.locationName,
      city: loc.city,
      state: loc.state,
      country: loc.country,
      addedAt: new Date().toISOString(),
    };

    const exists = savedLocations.some(
      (s) => Math.abs(s.latitude - loc.latitude) < 0.01 && Math.abs(s.longitude - loc.longitude) < 0.01
    );
    if (!exists) {
      const updated = [...savedLocations, newItem];
      setSavedLocations(updated);
      try {
        localStorage.setItem('heatshield_saved_places', JSON.stringify(updated));
      } catch (e) {}
      if (currentUser) {
        await addSavedLocation(currentUser.uid, newItem);
      }
    }
  };

  const handleSelectSavedLocation = (item: SavedLocationItem) => {
    const newLoc: UserLocation = {
      latitude: item.latitude,
      longitude: item.longitude,
      locationName: item.locationName,
      city: item.city,
      state: item.state,
      country: item.country,
      source: 'saved',
      timestamp: new Date().toISOString(),
    };
    handleLocationSelected(newLoc);
    setActiveTab('home');
  };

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
        Math.abs(s.latitude - activeLocation.latitude) < 0.01 &&
        Math.abs(s.longitude - activeLocation.longitude) < 0.01
    );

  // Check count of active high-risk alerts
  const alertCount =
    weatherData?.analysis?.riskLevel === 'Extreme' ||
    weatherData?.analysis?.riskLevel === 'Very High' ||
    weatherData?.analysis?.riskLevel === 'High'
      ? 1
      : 0;

  return (
    <div className="min-h-screen bg-[#F7FAFC] text-[#172033] font-sans flex flex-col selection:bg-blue-600 selection:text-white">
      {/* Top Application Header with Primary Navigation & More Menu */}
      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => setActiveTab(tab)}
        activeLocation={activeLocation}
        onChangeLocationClick={() => {
          setIsOnboardingLocation(false);
          setShowLocationModal(true);
        }}
        onRefreshClick={() => loadWeatherData(activeLocation, true)}
        isRefreshing={isRefreshingWeather}
        alertCount={alertCount}
        currentUser={currentUser}
        onOpenAuth={() => setShowAuthModal(true)}
      />

      {/* Main Content View Switcher */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 pb-20 sm:pb-8">
        {/* 1. Home */}
        {activeTab === 'home' && (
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
            onNavigateToForecast={() => setActiveTab('forecast')}
            onNavigateToMap={() => setActiveTab('map')}
            onSaveLocationBookmark={handleSaveLocationBookmark}
            isBookmarked={!!isCurrentLocationBookmarked}
            onOpenDataScience={() => setActiveTab('science')}
          />
        )}

        {/* 2. Heat Forecast */}
        {activeTab === 'forecast' && (
          <HeatForecastView
            weatherData={weatherData}
            onChangeLocation={() => {
              setIsOnboardingLocation(false);
              setShowLocationModal(true);
            }}
          />
        )}

        {/* 3. Heat Map */}
        {activeTab === 'map' && (
          <HeatMapView
            weatherData={weatherData}
            onSelectLocation={handleLocationSelected}
          />
        )}

        {/* 4. Plan My Day */}
        {activeTab === 'plan' && (
          <PlanMyDayView
            weatherData={weatherData}
            onNavigateToForecast={() => setActiveTab('forecast')}
            onNavigateToSafety={() => setActiveTab('safety')}
          />
        )}

        {/* 5. Nearby Cooling & Emergency Care */}
        {activeTab === 'nearby' && (
          <NearbyCoolingHelpView weatherData={weatherData} />
        )}

        {/* 6. Alerts */}
        {activeTab === 'alerts' && (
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
        {activeTab === 'trend' && (
          <HeatTrendView
            weatherData={weatherData}
            onNavigateToForecast={() => setActiveTab('forecast')}
          />
        )}

        {/* 11. Night Recovery */}
        {activeTab === 'recovery' && (
          <NightRecoveryView weatherData={weatherData} />
        )}

        {/* 12. Your Heat History */}
        {activeTab === 'history' && (
          <HeatHistoryView weatherData={weatherData} />
        )}

        {/* 13. My Heat Profile */}
        {activeTab === 'my-profile' && (
          <PersonalHeatProfileView />
        )}

        {/* 14. Key Insights */}
        {activeTab === 'insights' && (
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
      </main>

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
          if (activeLocation) {
            setShowLocationModal(false);
          }
        }}
      />

      {/* Transparent Data & Science Modal */}
      <DataAndScienceModal
        isOpen={showDataScienceModal}
        onClose={() => setShowDataScienceModal(false)}
      />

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
  );
}

export default App;
