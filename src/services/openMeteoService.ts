/**
 * Open-Meteo Real Weather & Geocoding Service
 * Direct integration with Open-Meteo API — 100% Real Meteorological Data
 */

import {
  AirQualityData,
  CompleteWeatherData,
  CurrentWeatherData,
  DailyForecastItem,
  GeocodingResult,
  HourlyForecastItem,
  UserLocation,
} from '../types/weather';
import { analyzeHumanHeatImpact } from '../utils/heatHealthEngine';

/**
 * Maps WMO Weather Interpretation Codes (WW) to human-friendly descriptions
 */
export function getWeatherDescription(code: number): string {
  switch (code) {
    case 0:
      return 'Clear sky';
    case 1:
      return 'Mainly clear';
    case 2:
      return 'Partly cloudy';
    case 3:
      return 'Overcast';
    case 45:
    case 48:
      return 'Fog / Haze';
    case 51:
      return 'Light drizzle';
    case 53:
      return 'Moderate drizzle';
    case 55:
      return 'Dense drizzle';
    case 56:
    case 57:
      return 'Freezing drizzle';
    case 61:
      return 'Slight rain';
    case 63:
      return 'Moderate rain';
    case 65:
      return 'Heavy rain';
    case 66:
    case 67:
      return 'Freezing rain';
    case 71:
      return 'Slight snow fall';
    case 73:
      return 'Moderate snow fall';
    case 75:
      return 'Heavy snow fall';
    case 77:
      return 'Snow grains';
    case 80:
      return 'Slight rain showers';
    case 81:
      return 'Moderate rain showers';
    case 82:
      return 'Violent rain showers';
    case 85:
    case 86:
      return 'Snow showers';
    case 95:
      return 'Thunderstorm';
    case 96:
    case 99:
      return 'Thunderstorm with hail';
    default:
      return 'Clear / Fair';
  }
}

export async function fetchRealAirQuality(
  latitude: number,
  longitude: number
): Promise<AirQualityData | null> {
  try {
    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=european_aqi,us_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,uv_index`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.current) return null;

    const eAqi = data.current.european_aqi;
    let category: AirQualityData['category'] = 'Good';
    if (eAqi > 100) category = 'Extremely Poor';
    else if (eAqi > 75) category = 'Very Poor';
    else if (eAqi > 50) category = 'Poor';
    else if (eAqi > 25) category = 'Moderate';
    else if (eAqi > 10) category = 'Fair';
    else category = 'Good';

    return {
      europeanAqi: data.current.european_aqi ?? undefined,
      usAqi: data.current.us_aqi ?? undefined,
      pm25: data.current.pm2_5 != null ? Math.round(data.current.pm2_5 * 10) / 10 : undefined,
      pm10: data.current.pm10 != null ? Math.round(data.current.pm10 * 10) / 10 : undefined,
      ozone: data.current.ozone != null ? Math.round(data.current.ozone * 10) / 10 : undefined,
      nitrogenDioxide: data.current.nitrogen_dioxide != null ? Math.round(data.current.nitrogen_dioxide * 10) / 10 : undefined,
      sulphurDioxide: data.current.sulphur_dioxide != null ? Math.round(data.current.sulphur_dioxide * 10) / 10 : undefined,
      carbonMonoxide: data.current.carbon_monoxide != null ? Math.round(data.current.carbon_monoxide * 10) / 10 : undefined,
      uvIndex: data.current.uv_index != null ? Math.round(data.current.uv_index * 10) / 10 : undefined,
      category,
      source: 'Open-Meteo Air Quality & CAMS',
    };
  } catch (e) {
    console.warn('Real air quality stream currently unavailable for location:', e);
    return null;
  }
}

/**
 * Fetches real weather data from Open-Meteo API for given coordinates
 */
export async function fetchRealWeather(
  latitude: number,
  longitude: number,
  location: UserLocation
): Promise<CompleteWeatherData> {
  console.log(`[HeatShield Weather] Request coordinates: lat=${latitude.toFixed(5)}, lon=${longitude.toFixed(5)}`);

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,is_day,surface_pressure,direct_normal_irradiance,uv_index&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,weather_code,is_day,uv_index,wind_speed_10m,direct_normal_irradiance&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_probability_max,uv_index_max,sunrise,sunset&timezone=auto&forecast_days=6`;

  // Fetch meteorological forecast and real air quality in parallel
  const [response, airQuality] = await Promise.all([
    fetch(url),
    fetchRealAirQuality(latitude, longitude),
  ]);

  if (!response.ok) {
    throw new Error(`Weather service returned HTTP ${response.status}`);
  }

  const data = await response.json();

  if (!data.current) {
    throw new Error('Weather data format invalid');
  }

  console.log('[HeatShield Weather] Response timestamp:', data.current.time || new Date().toISOString());

  const current: CurrentWeatherData = {
    temperature: Math.round(data.current.temperature_2m * 10) / 10,
    apparentTemperature: Math.round(data.current.apparent_temperature * 10) / 10,
    relativeHumidity: Math.round(data.current.relative_humidity_2m),
    windSpeed: Math.round(data.current.wind_speed_10m * 10) / 10,
    weatherCode: data.current.weather_code,
    weatherDescription: getWeatherDescription(data.current.weather_code),
    precipitation: data.current.precipitation ?? 0,
    isDay: data.current.is_day === 1,
    time: data.current.time,
    updatedAt: new Date(),
    uvIndex: data.current.uv_index != null ? Math.round(data.current.uv_index * 10) / 10 : undefined,
    directRadiation: data.current.direct_normal_irradiance != null ? Math.round(data.current.direct_normal_irradiance) : undefined,
    surfacePressure: data.current.surface_pressure != null ? Math.round(data.current.surface_pressure) : undefined,
    sunrise: data.daily?.sunrise?.[0] ? data.daily.sunrise[0] : undefined,
    sunset: data.daily?.sunset?.[0] ? data.daily.sunset[0] : undefined,
    airQuality,
  };

  // Extract next 24 hours of hourly data starting from current time
  const hourlyTimes: string[] = data.hourly?.time || [];
  const currentIsoPrefix = data.current.time ? data.current.time.slice(0, 13) : '';
  let startIndex = hourlyTimes.findIndex((t: string) => t.startsWith(currentIsoPrefix));
  if (startIndex === -1) startIndex = 0;

  const next24Hourly = hourlyTimes.slice(startIndex, startIndex + 24);
  const hourly: HourlyForecastItem[] = next24Hourly.map((timeStr: string, idx: number) => {
    const dataIndex = startIndex + idx;
    const dateObj = new Date(timeStr);
    const hours = dateObj.getHours();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHour = hours % 12 === 0 ? 12 : hours % 12;
    const displayTime = idx === 0 ? 'Now' : `${displayHour} ${ampm}`;

    const code = data.hourly.weather_code?.[dataIndex] ?? 0;
    return {
      time: timeStr,
      displayTime,
      temperature: Math.round((data.hourly.temperature_2m?.[dataIndex] ?? current.temperature) * 10) / 10,
      apparentTemperature: Math.round((data.hourly.apparent_temperature?.[dataIndex] ?? current.apparentTemperature) * 10) / 10,
      relativeHumidity: Math.round(data.hourly.relative_humidity_2m?.[dataIndex] ?? current.relativeHumidity),
      precipitationProbability: data.hourly.precipitation_probability?.[dataIndex] ?? 0,
      weatherCode: code,
      weatherDescription: getWeatherDescription(code),
      isDay: data.hourly.is_day?.[dataIndex] === 1,
      uvIndex: data.hourly.uv_index?.[dataIndex] != null ? Math.round(data.hourly.uv_index[dataIndex] * 10) / 10 : undefined,
      windSpeed: data.hourly.wind_speed_10m?.[dataIndex] != null ? Math.round(data.hourly.wind_speed_10m[dataIndex] * 10) / 10 : undefined,
      directRadiation: data.hourly.direct_normal_irradiance?.[dataIndex] != null ? Math.round(data.hourly.direct_normal_irradiance[dataIndex]) : undefined,
    };
  });

  // Extract 5-day daily forecast
  const dailyDates: string[] = data.daily?.time || [];
  const daily: DailyForecastItem[] = dailyDates.slice(0, 5).map((dateStr: string, dIdx: number) => {
    const dateObj = new Date(dateStr);
    const isToday = dIdx === 0;
    const dayName = isToday
      ? 'Today'
      : dateObj.toLocaleDateString('en-US', { weekday: 'short' });

    const code = data.daily.weather_code?.[dIdx] ?? 0;
    return {
      date: dateStr,
      dayName,
      temperatureMax: Math.round(data.daily.temperature_2m_max?.[dIdx] ?? 0),
      temperatureMin: Math.round(data.daily.temperature_2m_min?.[dIdx] ?? 0),
      apparentTemperatureMax: Math.round(data.daily.apparent_temperature_max?.[dIdx] ?? 0),
      apparentTemperatureMin: Math.round(data.daily.apparent_temperature_min?.[dIdx] ?? 0),
      precipitationProbabilityMax: data.daily.precipitation_probability_max?.[dIdx] ?? 0,
      weatherCode: code,
      weatherDescription: getWeatherDescription(code),
      sunrise: data.daily?.sunrise?.[dIdx],
      sunset: data.daily?.sunset?.[dIdx],
      uvIndexMax: data.daily?.uv_index_max?.[dIdx] != null ? Math.round(data.daily.uv_index_max[dIdx] * 10) / 10 : undefined,
    };
  });

  const analysis = analyzeHumanHeatImpact(current, hourly, daily, data.current.time);

  return {
    location,
    current,
    hourly,
    daily,
    rawSource: 'Open-Meteo & Copernicus CAMS',
    sourceTimestamp: data.current.time,
    analysis,
  };
}

/**
 * Searches for cities, areas, and localities using Open-Meteo Geocoding API
 */
export async function searchLocations(query: string): Promise<GeocodingResult[]> {
  if (!query || query.trim().length < 2) {
    return [];
  }

  const cleanQuery = query.trim();
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cleanQuery)}&count=10&language=en&format=json`;

  try {
    const res = await fetch(url);
    if (!res.ok) {
      return [];
    }
    const data = await res.json();
    if (!data.results || !Array.isArray(data.results)) {
      return [];
    }

    return data.results.map((r: any) => {
      const parts = [r.name, r.admin2, r.admin1, r.country].filter(Boolean);
      return {
        id: r.id,
        name: r.name,
        latitude: r.latitude,
        longitude: r.longitude,
        elevation: r.elevation,
        feature_code: r.feature_code,
        country_code: r.country_code,
        admin1: r.admin1,
        admin2: r.admin2,
        country: r.country,
        display_name: parts.join(', '),
      };
    });
  } catch (err) {
    console.error('Location search error:', err);
    return [];
  }
}

/**
 * Reverse geocodes latitude and longitude to get recognized location name & locality details
 */
export async function reverseGeocode(latitude: number, longitude: number): Promise<{
  locationName: string;
  locality?: string;
  district?: string;
  mandal?: string;
  subdistrict?: string;
  city: string;
  state?: string;
  country?: string;
}> {
  // 1. Try OpenStreetMap Nominatim for fine-grained locality & subdistrict
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`;
    const res = await fetch(url, {
      headers: {
        'Accept-Language': 'en',
      },
    });

    if (res.ok) {
      const data = await res.json();
      if (data && data.address) {
        const addr = data.address;

        // Granular locality from specific to general
        const locality =
          data.name ||
          addr.village ||
          addr.hamlet ||
          addr.suburb ||
          addr.neighbourhood ||
          addr.residential ||
          addr.quarter ||
          addr.locality ||
          addr.amenity ||
          addr.building ||
          addr.road ||
          addr.isolated_dwelling ||
          '';

        // Extract subdistrict / mandal / tehsil / taluk / county
        const mandal =
          addr.mandal ||
          addr.subdistrict ||
          addr.tehsil ||
          addr.taluk ||
          addr.county ||
          addr.city_district ||
          '';

        // Extract city / town / municipality
        const cityOrTown =
          addr.city ||
          addr.town ||
          addr.municipality ||
          '';

        // Extract district
        const district =
          addr.district ||
          addr.state_district ||
          cityOrTown ||
          '';

        const state = addr.state || '';
        const country = addr.country || 'India';

        // Build clean, accurate locality name
        let primaryName = '';
        if (locality && mandal && locality.toLowerCase() !== mandal.toLowerCase()) {
          primaryName = `${locality}, ${mandal}`;
        } else if (locality && district && locality.toLowerCase() !== district.toLowerCase()) {
          primaryName = `${locality}, ${district}`;
        } else if (locality) {
          primaryName = locality;
        } else if (mandal && district && mandal.toLowerCase() !== district.toLowerCase()) {
          primaryName = `${mandal}, ${district}`;
        } else if (mandal) {
          primaryName = mandal;
        } else if (cityOrTown) {
          primaryName = cityOrTown;
        } else if (district) {
          primaryName = district;
        } else {
          // If no recognized place names, use exact coordinates
          primaryName = `${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`;
        }

        const city = cityOrTown || district || mandal || locality || 'Selected Location';

        const result = {
          locationName: primaryName,
          locality: locality || primaryName,
          district,
          mandal,
          subdistrict: mandal,
          city,
          state,
          country,
        };

        console.log('[HeatShield Location] Reverse geocoded location:', result.locationName, `(District: ${result.district || ''}, State: ${result.state || ''})`);
        return result;
      }
    }
  } catch (err) {
    console.warn('Nominatim reverse geocoding failed, trying secondary geocoder...', err);
  }

  // 2. Secondary Fallback: BigDataCloud Client Reverse Geocode API
  try {
    const bdcUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`;
    const bdcRes = await fetch(bdcUrl);
    if (bdcRes.ok) {
      const bdcData = await bdcRes.json();
      const locality = bdcData.locality || bdcData.localityInfo?.informative?.[0]?.name || bdcData.city || '';
      const district = bdcData.localityInfo?.administrative?.[2]?.name || bdcData.city || '';
      const state = bdcData.principalSubdivision || '';
      const country = bdcData.countryName || 'India';

      let primaryName = locality || district || `${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`;
      if (locality && district && locality.toLowerCase() !== district.toLowerCase()) {
        primaryName = `${locality}, ${district}`;
      }

      const result = {
        locationName: primaryName,
        locality: locality || primaryName,
        district,
        city: bdcData.city || locality || district || 'Selected Area',
        state,
        country,
      };

      console.log('[HeatShield Location] Reverse geocoded location (via BDC):', result.locationName);
      return result;
    }
  } catch (bdcErr) {
    console.warn('Secondary reverse geocoder failed:', bdcErr);
  }

  // 3. Fallback: Exact GPS coordinates (NEVER a fake city)
  const fallback = {
    locationName: `${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`,
    locality: `${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`,
    city: 'Exact Coordinates',
    country: 'India',
  };
  console.log('[HeatShield Location] Reverse geocoded location (exact coords fallback):', fallback.locationName);
  return fallback;
}
