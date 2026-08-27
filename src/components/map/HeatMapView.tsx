/**
 * Heat Map View - HeatShield AI
 * Real interactive heat map showing microclimates, thermal risk color pins, and location selection
 */

import React, { useEffect, useRef, useState } from 'react';
import * as L from 'leaflet';
import {
  MapPin,
  Compass,
  Check,
  Search,
  Loader2,
  AlertTriangle,
  Info,
  Flame,
  Thermometer,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { CompleteWeatherData, GeocodingResult, UserLocation } from '../../types/weather';
import { reverseGeocode, searchLocations } from '../../services/openMeteoService';
import { computeHeatIndex, getHeatRiskLevel } from '../../utils/heatHealthEngine';

interface HeatMapViewProps {
  weatherData: CompleteWeatherData | null;
  onSelectLocation: (location: UserLocation) => void;
}

interface SurroundingPoint {
  id: string;
  name: string;
  lat: number;
  lng: number;
  temp: number;
  apparentTemp: number;
  riskLevel: 'Low' | 'Moderate' | 'High' | 'Very High' | 'Extreme';
  dotColor: string;
  badgeBg: string;
  badgeColor: string;
}

export const HeatMapView: React.FC<HeatMapViewProps> = ({
  weatherData,
  onSelectLocation,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerGroupRef = useRef<L.LayerGroup | null>(null);

  const initialLat = weatherData?.location.latitude || 20.5937;
  const initialLng = weatherData?.location.longitude || 78.9629;

  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>({
    lat: initialLat,
    lng: initialLng,
  });
  const [selectedPoint, setSelectedPoint] = useState<UserLocation | null>(null);
  const [isGeocoding, setIsGeocoding] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GeocodingResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  // Create surrounding sample points around active coordinates for microclimate visualization
  const getSurroundingPoints = (centerLat: number, centerLng: number, baseTemp: number): SurroundingPoint[] => {
    const offsets = [
      { name: 'North District', dLat: 0.08, dLng: 0.02, tempDiff: 0.8 },
      { name: 'East Commercial Hub', dLat: 0.03, dLng: 0.09, tempDiff: 1.4 },
      { name: 'South Suburban Zone', dLat: -0.07, dLng: -0.02, tempDiff: -0.6 },
      { name: 'West Green Park Area', dLat: -0.02, dLng: -0.08, tempDiff: -1.2 },
      { name: 'Central Urban Core', dLat: 0.0, dLng: 0.0, tempDiff: 1.2 },
    ];

    return offsets.map((o, idx) => {
      const pTemp = Math.round((baseTemp + o.tempDiff) * 10) / 10;
      const pApparent = Math.round((pTemp + 2.5) * 10) / 10;
      const risk = getHeatRiskLevel(pTemp, pApparent, pTemp + 1, 28);
      return {
        id: `surround-${idx}`,
        name: o.name,
        lat: centerLat + o.dLat,
        lng: centerLng + o.dLng,
        temp: pTemp,
        apparentTemp: pApparent,
        riskLevel: risk.level,
        dotColor: risk.dotColor,
        badgeBg: risk.badgeBg,
        badgeColor: risk.badgeColor,
      };
    });
  };

  const surrounding = getSurroundingPoints(
    mapCenter.lat,
    mapCenter.lng,
    weatherData?.current.temperature || 34
  );

  // Reverse geocode when map is clicked
  const handleMapClick = async (lat: number, lng: number) => {
    setIsGeocoding(true);
    setMapCenter({ lat, lng });

    try {
      const geo = await reverseGeocode(lat, lng);
      const newLoc: UserLocation = {
        latitude: lat,
        longitude: lng,
        locationName: geo.locationName || `${lat.toFixed(3)}, ${lng.toFixed(3)}`,
        city: geo.city,
        state: geo.state,
        country: geo.country,
        source: 'map',
        timestamp: new Date().toISOString(),
      };
      setSelectedPoint(newLoc);
    } catch (e) {
      const fallback: UserLocation = {
        latitude: lat,
        longitude: lng,
        locationName: `Location (${lat.toFixed(3)}, ${lng.toFixed(3)})`,
        city: 'Selected Point',
        source: 'map',
        timestamp: new Date().toISOString(),
      };
      setSelectedPoint(fallback);
    } finally {
      setIsGeocoding(false);
    }
  };

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [mapCenter.lat, mapCenter.lng],
        zoom: 12,
        zoomControl: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(map);

      const markerGroup = L.layerGroup().addTo(map);
      markerGroupRef.current = markerGroup;

      map.on('click', (e: L.LeafletMouseEvent) => {
        handleMapClick(e.latlng.lat, e.latlng.lng);
      });

      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update map markers when center or surrounding changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = markerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // Add surrounding markers
    surrounding.forEach((p) => {
      const pinHtml = `
        <div style="background: white; border: 2px solid ${p.riskLevel === 'Extreme' || p.riskLevel === 'Very High' ? '#e11d48' : '#f59e0b'}; border-radius: 12px; padding: 4px 8px; font-weight: 800; font-size: 11px; box-shadow: 0 4px 10px rgba(0,0,0,0.15); display: flex; align-items: center; gap: 4px; white-space: nowrap; transform: translate(-50%, -50%);">
          <span>${p.dotColor}</span>
          <span style="color: #0f172a;">${p.temp}°C</span>
        </div>
      `;

      const customIcon = L.divIcon({
        className: 'custom-heat-pin',
        html: pinHtml,
        iconSize: [60, 26],
      });

      const m = L.marker([p.lat, p.lng], { icon: customIcon }).addTo(group);
      m.on('click', () => {
        handleMapClick(p.lat, p.lng);
      });
    });

    // Add main center pin
    const mainIcon = L.divIcon({
      className: 'main-center-pin',
      html: `
        <div style="width: 20px; height: 20px; border-radius: 50%; background: #e11d48; border: 3px solid white; box-shadow: 0 0 0 4px rgba(225,29,72,0.3); transform: translate(-50%, -50%);"></div>
      `,
      iconSize: [20, 20],
    });
    L.marker([mapCenter.lat, mapCenter.lng], { icon: mainIcon }).addTo(group);

    map.setView([mapCenter.lat, mapCenter.lng], map.getZoom());
  }, [mapCenter]);

  // Search handler
  useEffect(() => {
    if (!searchQuery || searchQuery.trim().length < 2) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const results = await searchLocations(searchQuery);
        setSearchResults(results);
        setShowDropdown(true);
      } catch (err) {
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSelectSearchResult = (res: GeocodingResult) => {
    setSearchQuery('');
    setShowDropdown(false);
    handleMapClick(res.latitude, res.longitude);
  };

  const handleConfirmLocation = () => {
    if (selectedPoint) {
      onSelectLocation(selectedPoint);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 pb-20 sm:pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div>
          <div className="flex items-center gap-2 text-blue-600 text-xs font-semibold uppercase tracking-wider mb-1">
            <Compass className="w-4 h-4" />
            <span>Regional Spatial Heat Risk</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#172033] tracking-tight">
            Interactive Heat Map
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] font-normal mt-0.5">
            Compare regional heat stress and tap anywhere to inspect localized conditions.
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search any neighborhood, town, or city to view on map..."
            className="w-full pl-10 pr-10 py-3 rounded-2xl bg-white border border-[#DCE6F2] text-sm font-normal text-[#172033] placeholder:text-[#64748B] shadow-2xs focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
          {isSearching && (
            <Loader2 className="w-4 h-4 text-blue-600 animate-spin absolute right-3.5" />
          )}
        </div>

        {/* Search Results Dropdown */}
        {showDropdown && searchResults.length > 0 && (
          <div className="absolute z-50 mt-1 w-full bg-white rounded-2xl border border-[#DCE6F2] shadow-xl max-h-60 overflow-y-auto divide-y divide-[#DCE6F2]">
            {searchResults.map((r) => (
              <div
                key={r.id}
                onClick={() => handleSelectSearchResult(r)}
                className="p-3.5 hover:bg-blue-50/70 transition-colors cursor-pointer flex items-center gap-3"
              >
                <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                <div>
                  <div className="font-semibold text-sm text-[#172033]">{r.name}</div>
                  <div className="text-xs text-[#64748B] font-normal">{r.display_name}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Interactive Map Container */}
      <div className="bg-white rounded-3xl border border-[#DCE6F2] overflow-hidden shadow-xs space-y-4 p-4">
        <div className="relative h-[420px] sm:h-[500px] w-full rounded-2xl overflow-hidden border border-[#DCE6F2]">
          <div ref={mapContainerRef} className="h-full w-full" />
          {isGeocoding && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-xs flex items-center justify-center z-[1000]">
              <div className="bg-white px-4 py-2 rounded-xl shadow-lg border border-[#DCE6F2] flex items-center gap-2 text-xs font-semibold text-[#172033]">
                <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
                <span>Locating place...</span>
              </div>
            </div>
          )}
        </div>

        {/* Map Legend */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748B] px-2 font-normal">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="flex items-center gap-1 font-medium text-emerald-700">🟢 Low Risk</span>
            <span className="flex items-center gap-1 font-medium text-amber-700">🟡 Moderate</span>
            <span className="flex items-center gap-1 font-medium text-orange-700">🟠 High</span>
            <span className="flex items-center gap-1 font-medium text-rose-700">🔴 Very High</span>
            <span className="flex items-center gap-1 font-medium text-purple-700">🟣 Extreme</span>
          </div>
          <span className="text-xs text-[#64748B] font-normal">
            Tap anywhere on the map to inspect or select a new active location.
          </span>
        </div>
      </div>

      {/* Selected Location Action Bar */}
      {selectedPoint && (
        <div className="bg-white rounded-3xl border border-blue-300 ring-2 ring-blue-500/10 p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <div className="font-semibold text-base text-[#172033]">
                {selectedPoint.locationName}
              </div>
              <div className="text-xs text-[#64748B] font-normal">
                Coordinates: {selectedPoint.latitude.toFixed(4)}, {selectedPoint.longitude.toFixed(4)}
              </div>
            </div>
          </div>

          <button
            onClick={handleConfirmLocation}
            className="py-2.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs transition-all flex items-center gap-2 cursor-pointer"
          >
            <Check className="w-4 h-4 text-white" />
            <span>Switch to this location</span>
          </button>
        </div>
      )}
    </div>
  );
};
