/**
 * Nearby Cooling & Emergency Care View
 * Queries verified OpenStreetMap Overpass API for real hospitals, clinics,
 * pharmacies, shaded parks, and drinking water points near active coordinates.
 * 
 * 100% Real Geographic Amenities — No fake places.
 */

import React, { useState, useEffect } from 'react';
import { CompleteWeatherData } from '../../types/weather';
import { fetchRealNearbyPlaces, NearbyPlace } from '../../services/nearbyService';
import {
  MapPin,
  Building2,
  Stethoscope,
  Pill,
  TreePine,
  Droplet,
  Navigation,
  ExternalLink,
  Search,
  Loader2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

interface NearbyCoolingHelpViewProps {
  weatherData: CompleteWeatherData | null;
}

export function NearbyCoolingHelpView({ weatherData }: NearbyCoolingHelpViewProps) {
  const [places, setPlaces] = useState<NearbyPlace[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string>('all');
  const [searchFilter, setSearchFilter] = useState<string>('');

  const location = weatherData?.location;

  const loadPlaces = async () => {
    if (!location) return;
    setIsLoading(true);
    setError(null);

    try {
      const results = await fetchRealNearbyPlaces(location.latitude, location.longitude, 8000);
      setPlaces(results);
    } catch (err: any) {
      console.error('Failed to load real nearby places:', err);
      setError('Unable to load nearby facilities right now. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPlaces();
  }, [location?.latitude, location?.longitude]);

  const filterOptions = [
    { id: 'all', label: 'All Places', count: places.length },
    {
      id: 'hospital',
      label: 'Hospitals',
      count: places.filter((p) => p.type === 'hospital').length,
    },
    {
      id: 'clinic',
      label: 'Clinics',
      count: places.filter((p) => p.type === 'clinic').length,
    },
    {
      id: 'pharmacy',
      label: 'Pharmacies',
      count: places.filter((p) => p.type === 'pharmacy').length,
    },
    {
      id: 'park',
      label: 'Parks & Shade',
      count: places.filter((p) => p.type === 'park').length,
    },
    {
      id: 'drinking_water',
      label: 'Water Points',
      count: places.filter((p) => p.type === 'drinking_water').length,
    },
  ];

  const filteredPlaces = places.filter((p) => {
    if (filterType !== 'all' && p.type !== filterType) {
      return false;
    }
    if (searchFilter.trim().length > 0) {
      const q = searchFilter.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        (p.address && p.address.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const getPlaceIcon = (type: NearbyPlace['type']) => {
    switch (type) {
      case 'hospital':
        return <Building2 className="w-4 h-4 text-rose-600" />;
      case 'clinic':
        return <Stethoscope className="w-4 h-4 text-blue-600" />;
      case 'pharmacy':
        return <Pill className="w-4 h-4 text-emerald-600" />;
      case 'park':
        return <TreePine className="w-4 h-4 text-emerald-700" />;
      case 'drinking_water':
        return <Droplet className="w-4 h-4 text-cyan-600" />;
      default:
        return <MapPin className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 pb-20 sm:pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-2 border border-blue-100 uppercase tracking-wider">
            <MapPin className="w-3.5 h-3.5" />
            <span>Local Heat Infrastructure</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#172033] tracking-tight">
            Nearby Cooling & Help
          </h1>
          <p className="text-sm font-normal text-[#64748B] mt-1">
            Real hospitals, clinics, pharmacies, and public shaded spaces mapped around {location?.locationName || 'your area'}.
          </p>
        </div>

        <button
          onClick={loadPlaces}
          disabled={isLoading}
          className="py-2 px-3.5 rounded-xl bg-white border border-[#DCE6F2] hover:bg-[#F7FAFC] text-[#172033] text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-2xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {filterOptions.map((opt) => (
          <button
            key={opt.id}
            onClick={() => setFilterType(opt.id)}
            className={`py-1.5 px-3 rounded-xl text-xs font-medium whitespace-nowrap transition-all border cursor-pointer flex items-center gap-1.5 ${
              filterType === opt.id
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'bg-white text-[#172033] border-[#DCE6F2] hover:bg-[#F7FAFC]'
            }`}
          >
            <span>{opt.label}</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                filterType === opt.id ? 'bg-blue-700 text-white' : 'bg-slate-100 text-[#64748B]'
              }`}
            >
              {opt.count}
            </span>
          </button>
        ))}
      </div>

      {/* Search Filter Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchFilter}
          onChange={(e) => setSearchFilter(e.target.value)}
          placeholder="Filter nearby places by name or street..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCE6F2] bg-white text-xs font-normal text-[#172033] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Results Container */}
      {isLoading ? (
        <div className="bg-white rounded-2xl border border-[#DCE6F2] p-12 text-center space-y-3 shadow-xs">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
          <p className="text-xs font-normal text-[#64748B]">
            Querying verified OpenStreetMap geographic data around {location?.locationName}...
          </p>
        </div>
      ) : error ? (
        <div className="bg-white rounded-2xl border border-rose-200 p-6 text-center space-y-2 shadow-xs">
          <AlertCircle className="w-6 h-6 text-rose-600 mx-auto" />
          <p className="text-xs font-normal text-[#172033]">{error}</p>
          <button
            onClick={loadPlaces}
            className="text-xs font-medium text-blue-600 hover:underline cursor-pointer"
          >
            Try reloading
          </button>
        </div>
      ) : filteredPlaces.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#DCE6F2] p-8 text-center space-y-2 shadow-xs">
          <MapPin className="w-8 h-8 text-slate-300 mx-auto" />
          <div className="font-semibold text-sm text-[#172033]">
            No mapped facilities found within 8 km
          </div>
          <p className="text-xs font-normal text-[#64748B] max-w-sm mx-auto">
            In rural or newly developing districts, community health centers may not be tagged on OpenStreetMap yet. In an emergency, dial 108 or 112 for direct ambulance dispatch.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredPlaces.map((place) => (
            <div
              key={place.id}
              className="bg-white rounded-2xl border border-[#DCE6F2] p-4 shadow-xs flex flex-col justify-between gap-3 hover:border-blue-200 transition-all"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                      {getPlaceIcon(place.type)}
                    </div>
                    <span className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">
                      {place.categoryLabel}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                    {place.distanceKm} km away
                  </span>
                </div>

                <div className="font-semibold text-sm text-[#172033] leading-snug">
                  {place.name}
                </div>

                {place.address && (
                  <p className="text-xs font-normal text-[#64748B] line-clamp-2">
                    {place.address}
                  </p>
                )}
              </div>

              <div className="pt-2 border-t border-[#DCE6F2] flex items-center justify-between">
                <span className="text-[11px] text-[#64748B] font-normal">
                  {place.latitude.toFixed(3)}°N, {place.longitude.toFixed(3)}°E
                </span>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <span>Directions</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
