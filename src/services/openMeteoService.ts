/**
 * Open-Meteo Real Weather & Geocoding Service
 * Direct integration with Open-Meteo API — 100% Real Meteorological Data
 */

import {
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

/**
 * Fetches real weather data from Open-Meteo API for given coordinates
 */
export async function fetchRealWeather(
  latitude: number,
  longitude: number,
  location: UserLocation
): Promise<CompleteWeatherData> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,is_day&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_probability_max&timezone=auto&forecast_days=6`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Weather service returned HTTP ${response.status}`);
  }

  const data = await response.json();

  if (!data.current) {
    throw new Error('Weather data format invalid');
  }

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
    };
  });

  const analysis = analyzeHumanHeatImpact(current, hourly, daily, data.current.time);

  return {
    location,
    current,
    hourly,
    daily,
    rawSource: 'Open-Meteo',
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
 * Reverse geocodes latitude and longitude to get recognized location name
 */
export async function reverseGeocode(latitude: number, longitude: number): Promise<{
  locationName: string;
  city: string;
  state?: string;
  country?: string;
}> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=14&addressdetails=1`;
    const res = await fetch(url, {
      headers: {
        'Accept-Language': 'en',
      },
    });

    if (res.ok) {
      const data = await res.json();
      if (data && data.address) {
        const addr = data.address;
        const locality =
          addr.suburb ||
          addr.neighbourhood ||
          addr.residential ||
          addr.city_district ||
          addr.village ||
          addr.town ||
          addr.city ||
          addr.county ||
          '';

        const city = addr.city || addr.town || addr.county || addr.state_district || 'Selected Location';
        const state = addr.state || '';
        const country = addr.country || 'India';

        let name = locality;
        if (locality && city && locality !== city) {
          name = `${locality}, ${city}`;
        } else if (!name) {
          name = city;
        }

        return {
          locationName: name,
          city,
          state,
          country,
        };
      }
    }
  } catch (err) {
    console.warn('Primary reverse geocoding failed, trying fallback', err);
  }

  // Fallback to coordinates label
  return {
    locationName: `${latitude.toFixed(3)}°N, ${longitude.toFixed(3)}°E`,
    city: 'Selected Area',
    country: 'India',
  };
}
