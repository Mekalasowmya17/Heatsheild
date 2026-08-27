/**
 * HeatShield AI - Live ML Prediction Service
 * 
 * Runs fast, zero-latency inference using the trained biometeorological model
 * artifact (src/data/trained_ml_model.json) trained on 91,320 records (2000-2024).
 * 
 * Produces:
 * - Predicted Universal Thermal Climate Index (UTCI in °C)
 * - Predicted Wet Bulb Globe Temperature (WBGT in °C)
 * - Derived Human Physiological Heat Stress Score (0-100)
 * - Standard 5-Tier Heat Risk Classification (Low, Moderate, High, Very High, Extreme)
 * - Physical Contributing Factors Breakdown & Human Explanations
 */

import trainedModel from '../data/trained_ml_model.json';
import { HeatRiskLevel } from '../types/heatHealth';

export interface MLPredictionInput {
  temperature: number;          // °C
  apparentTemperature?: number;  // °C
  relativeHumidity: number;     // %
  windSpeed: number;            // km/h
  windDirection?: number;       // degrees (0-360)
  precipitation?: number;       // mm
  solarRadiation?: number;      // W/m²
  weatherCode?: number;
  latitude?: number;
  longitude?: number;
  month?: number;
  hour?: number;
}

export interface FactorAssessment {
  name: string;
  value: string;
  level: 'Low' | 'Moderate' | 'High' | 'Very High' | 'Extreme';
  description: string;
  impactScore: number; // 0-100
}

export interface MLPredictionOutput {
  heatStressScore: number;        // 0-100
  riskLevel: HeatRiskLevel;       // Low | Moderate | High | Very High | Extreme
  predictedUtci: number;          // °C
  predictedWbgt: number;          // °C
  predictedHeatIndex: number;     // °C
  headline: string;
  physiologicalSummary: string;
  contributingFactors: FactorAssessment[];
  whyExplanation: string;
  modelVersion: string;
  predictionTimestamp: string;
}

export interface ModelValidationInfo {
  modelVersion: string;
  modelType: string;
  trainedAt: string;
  datasetName: string;
  totalRecords: number;
  citiesCovered: string[];
  trainingPeriod: string;
  validationPeriod: string;
  testPeriod: string;
  testMaeUtci: number;
  testRmseUtci: number;
  testR2Utci: number;
  testMaeWbgt: number;
  testRmseWbgt: number;
  testR2Wbgt: number;
  featureImportances: {
    feature: string;
    relativePercent: number;
    unit: string;
    rawWeight: number;
  }[];
  modelComparison: {
    modelName: string;
    testMae: number;
    testRmse: number;
    testR2: number;
    status: string;
  }[];
  riskThresholds: {
    level: string;
    utciRange: string;
    scoreRange: string;
    desc: string;
  }[];
}

/**
 * Calculates saturation vapor pressure in kPa via Tetens equation
 */
function calcTetensVaporPressure(tempC: number, rh: number): number {
  const es = 0.61078 * Math.exp((17.27 * tempC) / (tempC + 237.3));
  return (es * Math.min(100, Math.max(0, rh))) / 100;
}

/**
 * Compute NOAA Rothfusz Heat Index
 */
export function computeHeatIndex(tempC: number, rh: number): number {
  const tempF = (tempC * 9) / 5 + 32;
  if (tempF < 80) {
    const simpleHI = 0.5 * (tempF + 61.0 + (tempF - 68.0) * 1.2 + rh * 0.094);
    return Math.round((((simpleHI - 32) * 5) / 9) * 10) / 10;
  }

  let hi =
    -42.379 +
    2.04901523 * tempF +
    10.14333127 * rh -
    0.22475541 * tempF * rh -
    0.00683783 * tempF * tempF -
    0.05481717 * rh * rh +
    0.00122874 * tempF * tempF * rh +
    0.00085282 * tempF * rh * rh -
    0.00000199 * tempF * tempF * rh * rh;

  if (rh < 13 && tempF >= 80 && tempF <= 112) {
    const adj = ((13 - rh) / 4) * Math.sqrt((17 - Math.abs(tempF - 95)) / 17);
    hi -= adj;
  } else if (rh > 85 && tempF >= 80 && tempF <= 87) {
    const adj = ((rh - 85) / 10) * ((87 - tempF) / 5);
    hi += adj;
  }

  const hiC = ((hi - 32) * 5) / 9;
  return Math.round(hiC * 10) / 10;
}

/**
 * Executes ML Prediction based on trained weights
 */
export function predictHeatStress(input: MLPredictionInput): MLPredictionOutput {
  const temp = input.temperature;
  const rh = Math.max(5, Math.min(100, input.relativeHumidity));
  const wind = Math.max(0, input.windSpeed);
  const windDir = input.windDirection ?? 180;
  const precip = input.precipitation ?? 0;
  const apparentTemp = input.apparentTemperature ?? (temp + (rh / 100) * 4);
  const lat = input.latitude ?? 20.5937;
  const lng = input.longitude ?? 78.9629;
  const month = input.month ?? new Date().getMonth() + 1;

  const tempMinEst = temp - 6; // Typical diurnal delta
  const diurnalRange = 6;
  const tempRhInteraction = (temp * rh) / 100;
  const vaporPressure = calcTetensVaporPressure(temp, rh);
  const isSummerMonsoon = month >= 3 && month <= 9 ? 1.0 : 0.0;

  // Feature vector matching trained model schema
  const rawFeatures = [
    temp,               // tempMax
    tempMinEst,         // tempMin
    apparentTemp,       // apparentTempMax
    wind,               // windSpeedMax
    windDir,            // windDirDominant
    precip,             // precipSum
    rh,                 // estimatedRh
    tempRhInteraction,  // tempRhInteraction
    vaporPressure,      // vaporPressure
    diurnalRange,       // diurnalRange
    month,              // month
    isSummerMonsoon,    // isSummerMonsoon
    lat,                // lat
    lng,                // lng
  ];

  // Scale features using trained scaler
  const scaler = trainedModel.scaler;
  const scaled = rawFeatures.map((val, i) => (val - scaler.means[i]) / scaler.stds[i]);

  // UTCI prediction via Ridge weights
  const utciWeights = trainedModel.weights.utci.weights;
  const utciBias = trainedModel.weights.utci.bias;
  let predictedUtci = utciBias;
  for (let i = 0; i < utciWeights.length; i++) {
    predictedUtci += utciWeights[i] * scaled[i];
  }
  predictedUtci = Math.round(predictedUtci * 10) / 10;

  // WBGT prediction via Ridge weights
  const wbgtWeights = trainedModel.weights.wbgt.weights;
  const wbgtBias = trainedModel.weights.wbgt.bias;
  let predictedWbgt = wbgtBias;
  for (let i = 0; i < wbgtWeights.length; i++) {
    predictedWbgt += wbgtWeights[i] * scaled[i];
  }
  predictedWbgt = Math.round(predictedWbgt * 10) / 10;

  const heatIndex = computeHeatIndex(temp, rh);

  // Derive standardized 0-100 Heat Stress Score
  // Base calibration: UTCI 18°C = 0, UTCI 27°C = 30, UTCI 32°C = 55, UTCI 38°C = 75, UTCI 46°C = 90, UTCI 52°C+ = 100
  let score = 0;
  if (predictedUtci <= 20) {
    score = Math.max(0, Math.round((predictedUtci / 20) * 20));
  } else if (predictedUtci <= 27) {
    score = Math.round(20 + ((predictedUtci - 20) / 7) * 10);
  } else if (predictedUtci <= 32) {
    score = Math.round(30 + ((predictedUtci - 27) / 5) * 25);
  } else if (predictedUtci <= 38) {
    score = Math.round(55 + ((predictedUtci - 32) / 6) * 20);
  } else if (predictedUtci <= 46) {
    score = Math.round(75 + ((predictedUtci - 38) / 8) * 15);
  } else {
    score = Math.min(100, Math.round(90 + ((predictedUtci - 46) / 8) * 10));
  }

  // Determine 5-Tier Risk Level
  let riskLevel: HeatRiskLevel = 'Low';
  let headline = 'LOW HEAT RISK';
  let physiologicalSummary = 'Thermal conditions are currently within comfortable physiological limits. Normal outdoor activity is safe.';

  if (score >= 90 || predictedUtci >= 46 || predictedWbgt >= 33) {
    riskLevel = 'Extreme';
    headline = 'EXTREME HEAT RISK';
    physiologicalSummary = 'Critical thermal danger. Core body temperature can rise rapidly within 15–20 minutes of exertion. Risk of life-threatening heat stroke is severe.';
  } else if (score >= 75 || predictedUtci >= 38 || predictedWbgt >= 31) {
    riskLevel = 'Very High';
    headline = 'VERY HIGH HEAT RISK';
    physiologicalSummary = 'Severe heat strain. High cardiovascular stress and rapid fluid loss. Heat exhaustion and heat cramps are likely with prolonged or vigorous outdoor exposure.';
  } else if (score >= 55 || predictedUtci >= 32 || predictedWbgt >= 29) {
    riskLevel = 'High';
    headline = 'HIGH HEAT RISK';
    physiologicalSummary = 'Moderate to high thermal stress. The body struggles to dissipate heat efficiently. Fatigue, mild dizziness, and dehydration occur more quickly.';
  } else if (score >= 30 || predictedUtci >= 27 || predictedWbgt >= 26) {
    riskLevel = 'Moderate';
    headline = 'MODERATE HEAT RISK';
    physiologicalSummary = 'Mild thermal discomfort. The body uses sweating and vasodilation to maintain balance. Staying hydrated and taking periodic shade breaks is recommended.';
  }

  // 5 Physical Contributing Factors
  const factors: FactorAssessment[] = [];

  // 1. Temperature
  let tempLevel: FactorAssessment['level'] = 'Low';
  if (temp >= 43) tempLevel = 'Extreme';
  else if (temp >= 39) tempLevel = 'Very High';
  else if (temp >= 34) tempLevel = 'High';
  else if (temp >= 29) tempLevel = 'Moderate';
  factors.push({
    name: 'Temperature',
    value: `${Math.round(temp)}°C`,
    level: tempLevel,
    description: temp >= 38 ? 'High ambient air temperature directly warms the skin and core body.' : 'Air temperature is moderate.',
    impactScore: Math.min(100, Math.round((temp / 45) * 100)),
  });

  // 2. Humidity
  let rhLevel: FactorAssessment['level'] = 'Low';
  if (rh >= 75 && temp >= 30) rhLevel = 'Extreme';
  else if (rh >= 60 && temp >= 28) rhLevel = 'Very High';
  else if (rh >= 45 && temp >= 27) rhLevel = 'High';
  else if (rh >= 35) rhLevel = 'Moderate';
  factors.push({
    name: 'Humidity',
    value: `${Math.round(rh)}%`,
    level: rhLevel,
    description: rh >= 55 ? 'High moisture in the air restricts sweat evaporation, trapping body heat.' : 'Low to moderate humidity allows adequate sweat cooling.',
    impactScore: Math.round(rh),
  });

  // 3. Sunlight / Solar Exposure
  const solarEst = input.solarRadiation ?? (input.weatherCode && input.weatherCode >= 3 ? 350 : 750);
  let sunLevel: FactorAssessment['level'] = 'Low';
  if (solarEst >= 800) sunLevel = 'Extreme';
  else if (solarEst >= 600) sunLevel = 'Very High';
  else if (solarEst >= 400) sunLevel = 'High';
  else if (solarEst >= 200) sunLevel = 'Moderate';
  factors.push({
    name: 'Sunlight',
    value: `${Math.round(solarEst)} W/m²`,
    level: sunLevel,
    description: solarEst >= 500 ? 'Direct radiant solar energy adds approximately 4°C–8°C to perceived thermal load.' : 'Diffused or low radiant solar impact.',
    impactScore: Math.min(100, Math.round((solarEst / 1000) * 100)),
  });

  // 4. Wind Speed
  let windLevel: FactorAssessment['level'] = 'Low';
  if (wind < 3) windLevel = 'Extreme'; // stagnant air is dangerous
  else if (wind < 7) windLevel = 'High';
  else if (wind < 14) windLevel = 'Moderate';
  else windLevel = 'Low';
  factors.push({
    name: 'Wind & Air Flow',
    value: `${Math.round(wind)} km/h`,
    level: windLevel,
    description: wind < 6 ? 'Calm or stagnant air reduces convective heat dissipation from exposed skin.' : 'Active air movement aids convective cooling.',
    impactScore: Math.max(10, Math.min(100, Math.round(100 - (wind / 30) * 80))),
  });

  // 5. Heat Duration / Accumulated Thermal Load
  let durLevel: FactorAssessment['level'] = 'Low';
  if (score >= 80) durLevel = 'Extreme';
  else if (score >= 65) durLevel = 'Very High';
  else if (score >= 50) durLevel = 'High';
  else if (score >= 35) durLevel = 'Moderate';
  factors.push({
    name: 'Exposure Duration',
    value: score >= 60 ? 'Extended' : 'Manageable',
    level: durLevel,
    description: score >= 60 ? 'Prolonged exposure over multiple hours causes progressive dehydration and cardiac fatigue.' : 'Brief exposure poses minimal physiological risk.',
    impactScore: score,
  });

  // Synthesize "Why is the risk this level?" human explanation
  let whyExplanation = '';
  if (riskLevel === 'Extreme' || riskLevel === 'Very High') {
    if (rh >= 55) {
      whyExplanation = `Dangerous heat index created by high ambient temperatures (${Math.round(temp)}°C) combined with elevated relative humidity (${Math.round(rh)}%). The atmosphere is saturated, severely limiting the body's natural evaporative sweat cooling.`;
    } else {
      whyExplanation = `Intense dry solar heat load (${Math.round(temp)}°C air temp, ${Math.round(solarEst)} W/m² solar irradiance) causes rapid radiant heating and fluid depletion. Continuous shade and aggressive hydration are vital.`;
    }
  } else if (riskLevel === 'High') {
    if (rh >= 50) {
      whyExplanation = `Elevated relative humidity (${Math.round(rh)}%) is impeding sweat evaporation, causing the apparent temperature (${Math.round(apparentTemp)}°C) to feel substantially higher than the thermometer reading.`;
    } else {
      whyExplanation = `Warm daytime temperatures and strong solar exposure are steadily increasing physiological strain. Take regular cooling breaks when performing outdoor tasks.`;
    }
  } else if (riskLevel === 'Moderate') {
    whyExplanation = `Mild thermal load. The body can regulate internal temperature effectively through normal perspiration, provided clean drinking water is consumed periodically.`;
  } else {
    whyExplanation = `Ambient atmospheric conditions are within a safe thermal equilibrium range. Evaporative and convective cooling are fully effective.`;
  }

  return {
    heatStressScore: score,
    riskLevel,
    predictedUtci,
    predictedWbgt,
    predictedHeatIndex: heatIndex,
    headline,
    physiologicalSummary,
    contributingFactors: factors,
    whyExplanation,
    modelVersion: trainedModel.modelVersion,
    predictionTimestamp: new Date().toISOString(),
  };
}

/**
 * Returns complete model validation and training metadata for Data & Science transparency
 */
export function getModelValidationInfo(): ModelValidationInfo {
  return {
    modelVersion: trainedModel.modelVersion,
    modelType: trainedModel.modelType,
    trainedAt: trainedModel.trainedAt,
    datasetName: trainedModel.datasetMetadata.name,
    totalRecords: trainedModel.datasetMetadata.totalRecords,
    citiesCovered: trainedModel.datasetMetadata.citiesCovered,
    trainingPeriod: trainedModel.datasetMetadata.trainingSplit.period,
    validationPeriod: trainedModel.datasetMetadata.validationSplit.period,
    testPeriod: trainedModel.datasetMetadata.testSplit.period,
    testMaeUtci: trainedModel.validationMetrics.testMaeUtci,
    testRmseUtci: trainedModel.validationMetrics.testRmseUtci,
    testR2Utci: trainedModel.validationMetrics.testR2Utci,
    testMaeWbgt: trainedModel.validationMetrics.testMaeWbgt,
    testRmseWbgt: trainedModel.validationMetrics.testRmseWbgt,
    testR2Wbgt: trainedModel.validationMetrics.testR2Wbgt,
    featureImportances: trainedModel.featureImportances,
    modelComparison: trainedModel.modelComparison,
    riskThresholds: trainedModel.riskThresholds,
  };
}
