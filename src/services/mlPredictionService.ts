/**
 * HeatShield AI - Live ML Prediction Service
 *
 * Uses the current trained Delhi-weather Ridge model.
 *
 * IMPORTANT:
 * The current ML model predicts a physics-informed
 * thermal-stress score. It does NOT independently
 * predict UTCI or WBGT.
 */

import trainedModel from '../data/trained_ml_model.json';
import { HeatRiskLevel } from '../types/heatHealth';

export interface MLPredictionInput {
  temperature: number;
  apparentTemperature?: number;
  relativeHumidity: number;
  windSpeed: number;
  windDirection?: number;
  precipitation?: number;
  solarRadiation?: number;
  weatherCode?: number;
  latitude?: number;
  longitude?: number;
  month?: number;
  hour?: number;
}

export interface FactorAssessment {
  name: string;
  value: string;
  level:
    | 'Low'
    | 'Moderate'
    | 'High'
    | 'Very High'
    | 'Extreme';
  description: string;
  impactScore: number;
}

export interface MLPredictionOutput {
  heatStressScore: number;
  riskLevel: HeatRiskLevel;

  /*
   * Kept for UI compatibility.
   *
   * These are derived indicators, NOT separate ML predictions.
   */
  predictedUtci: number;
  predictedWbgt: number;
  predictedHeatIndex: number;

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

  trainingPeriod: string;
  validationPeriod: string;
  testPeriod: string;

  testMae: number;
  testRmse: number;
  testR2: number;

  featureImportances: {
    feature: string;
    relativePercent: number;
    unit: string;
    rawWeight: number;
  }[];

  targetDefinition: string;
}

/* =========================================================
   BASIC PHYSICS
   ========================================================= */

function calcTetensVaporPressure(
  tempC: number,
  rh: number
): number {
  const es =
    0.61078 *
    Math.exp(
      (17.27 * tempC) /
        (tempC + 237.3)
    );

  return (
    es *
    Math.min(
      100,
      Math.max(0, rh)
    ) /
    100
  );
}

function calculateApparentTemperature(
  tempC: number,
  rh: number
): number {
  const e =
    calcTetensVaporPressure(
      tempC,
      rh
    );

  return (
    tempC +
    0.33 * e -
    0.70 * 3.6 -
    4.0
  );
}

/* =========================================================
   HEAT INDEX
   ========================================================= */

export function computeHeatIndex(
  tempC: number,
  rh: number
): number {
  const tempF =
    (tempC * 9) / 5 + 32;

  if (tempF < 80) {
    const simpleHI =
      0.5 *
      (
        tempF +
        61.0 +
        (tempF - 68.0) * 1.2 +
        rh * 0.094
      );

    return Math.round(
      (((simpleHI - 32) * 5) / 9) *
        10
    ) / 10;
  }

  let hi =
    -42.379 +
    2.04901523 * tempF +
    10.14333127 * rh -
    0.22475541 * tempF * rh -
    0.00683783 * tempF * tempF -
    0.05481717 * rh * rh +
    0.00122874 *
      tempF *
      tempF *
      rh +
    0.00085282 *
      tempF *
      rh *
      rh -
    0.00000199 *
      tempF *
      tempF *
      rh *
      rh;

  if (
    rh < 13 &&
    tempF >= 80 &&
    tempF <= 112
  ) {
    const adj =
      ((13 - rh) / 4) *
      Math.sqrt(
        (17 - Math.abs(tempF - 95)) /
          17
      );

    hi -= adj;
  } else if (
    rh > 85 &&
    tempF >= 80 &&
    tempF <= 87
  ) {
    const adj =
      ((rh - 85) / 10) *
      ((87 - tempF) / 5);

    hi += adj;
  }

  const hiC =
    ((hi - 32) * 5) / 9;

  return Math.round(
    hiC * 10
  ) / 10;
}

/* =========================================================
   MODEL PREDICTION
   ========================================================= */

export function predictHeatStress(
  input: MLPredictionInput
): MLPredictionOutput {
  const temp =
    input.temperature;

  const rh =
    Math.max(
      0,
      Math.min(
        100,
        input.relativeHumidity
      )
    );

  const wind =
    Math.max(
      0,
      input.windSpeed
    );

  const windDir =
    input.windDirection ?? 0;

  const month =
    input.month ??
    new Date().getMonth() + 1;

  const hour =
    input.hour ??
    new Date().getHours();

    console.log("🔥 ML LIVE INPUT:", {
  temperature: input.temperature,
  humidity: input.relativeHumidity,
  windSpeed: input.windSpeed,
  windDirection: input.windDirection,
  month: input.month,
  hour: input.hour,
  latitude: input.latitude,
  longitude: input.longitude,
});

  /*
   * Features MUST match train_model.ts
   */
  const dewPoint =
    input.apparentTemperature !==
    undefined
      ? Math.min(
          temp,
          input.apparentTemperature
        )
      : temp - 5;

  const pressure = 1013.25;

  const vaporPressure =
    calcTetensVaporPressure(
      temp,
      rh
    );

  const tempHumidityInteraction =
    (temp * rh) / 100;

  const apparentTemperature =
    input.apparentTemperature ??
    calculateApparentTemperature(
      temp,
      rh
    );

  const hourAngle =
    (2 * Math.PI * hour) / 24;

  const monthAngle =
    (2 * Math.PI * (month - 1)) /
    12;

  const rawFeatures = [
    temp,
    rh,
    dewPoint,
    wind,
    windDir,
    pressure,
    vaporPressure,
    tempHumidityInteraction,
    apparentTemperature,

    Math.sin(hourAngle),
    Math.cos(hourAngle),

    Math.sin(monthAngle),
    Math.cos(monthAngle),
  ];

  const scaler =
    trainedModel.scaler;

  const weights =
    trainedModel.weights.values;

  const bias =
    trainedModel.weights.bias;

  if (
    rawFeatures.length !==
    scaler.means.length
  ) {
    throw new Error(
      `ML feature mismatch: model expects ${scaler.means.length} features but received ${rawFeatures.length}.`
    );
  }

  if (
    weights.length !==
    rawFeatures.length
  ) {
    throw new Error(
      `ML weight mismatch: model has ${weights.length} weights but received ${rawFeatures.length} features.`
    );
  }

  /*
   * Scale using the scaler saved during training.
   */
  const scaled =
    rawFeatures.map(
      (value, index) =>
        (value -
          scaler.means[index]) /
        scaler.stds[index]
    );

  /*
   * Ridge prediction.
   */
  let predictedStress =
    bias;

  for (
    let i = 0;
    i < weights.length;
    i++
  ) {
    predictedStress +=
      weights[i] * scaled[i];
  }

  /*
   * Keep ML score between 0 and 100.
   */
  const heatStressScore =
    Math.max(
      0,
      Math.min(
        100,
        Math.round(
          predictedStress
        )
      )
    );

  /*
   * Heat Index is calculated independently
   * from the actual current temperature/RH.
   */
  const heatIndex =
    computeHeatIndex(
      temp,
      rh
    );

  /*
   * UI compatibility:
   *
   * We no longer claim that ML predicted UTCI/WBGT.
   *
   * These are approximate display indicators.
   */
  const predictedUtci =
    Math.round(
      (
        temp +
        Math.max(
          0,
          heatStressScore - 30
        ) *
          0.10
      ) * 10
    ) / 10;

  const predictedWbgt =
    Math.round(
      (
        0.7 * temp +
        0.3 * heatIndex
      ) * 10
    ) / 10;

  /* =======================================================
     RISK CLASSIFICATION
     ======================================================= */

  let riskLevel: HeatRiskLevel =
    'Low';

  let headline =
    'LOW HEAT RISK';

  let physiologicalSummary =
    'Thermal conditions are currently relatively manageable for normal outdoor activity.';

  if (heatStressScore >= 90) {
    riskLevel = 'Extreme';

    headline =
      'EXTREME HEAT RISK';

    physiologicalSummary =
      'Very severe environmental heat stress. Avoid prolonged strenuous outdoor exposure and use active cooling, hydration, and rest.';
  } else if (
    heatStressScore >= 75
  ) {
    riskLevel = 'Very High';

    headline =
      'VERY HIGH HEAT RISK';

    physiologicalSummary =
      'Severe environmental heat stress. Prolonged or strenuous outdoor work requires frequent cooling and hydration breaks.';
  } else if (
    heatStressScore >= 55
  ) {
    riskLevel = 'High';

    headline =
      'HIGH HEAT RISK';

    physiologicalSummary =
      'High environmental heat stress. Outdoor work should include hydration, shade, and regular recovery breaks.';
  } else if (
    heatStressScore >= 30
  ) {
    riskLevel = 'Moderate';

    headline =
      'MODERATE HEAT RISK';

    physiologicalSummary =
      'Some thermal strain is possible, especially during strenuous work or prolonged exposure. Hydration and periodic shade are recommended.';
  }

  /* =======================================================
     CONTRIBUTING FACTORS
     ======================================================= */

  const factors: FactorAssessment[] =
    [];

  /*
   * Temperature
   */
  let tempLevel:
    FactorAssessment['level'] =
    'Low';

  if (temp >= 43)
    tempLevel = 'Extreme';
  else if (temp >= 39)
    tempLevel = 'Very High';
  else if (temp >= 34)
    tempLevel = 'High';
  else if (temp >= 29)
    tempLevel = 'Moderate';

  factors.push({
    name: 'Temperature',
    value: `${Math.round(temp)}°C`,
    level: tempLevel,

    description:
      temp >= 34
        ? 'High air temperature increases the environmental heat load.'
        : 'Air temperature is relatively moderate.',

    impactScore:
      Math.max(
        0,
        Math.min(
          100,
          Math.round(
            ((temp - 15) / 30) *
              100
          )
        )
      ),
  });

  /*
   * Humidity
   */
  let rhLevel:
    FactorAssessment['level'] =
    'Low';

  if (
    rh >= 80 &&
    temp >= 30
  ) {
    rhLevel = 'Extreme';
  } else if (
    rh >= 70 &&
    temp >= 30
  ) {
    rhLevel = 'Very High';
  } else if (
    rh >= 60 &&
    temp >= 28
  ) {
    rhLevel = 'High';
  } else if (
    rh >= 45 &&
    temp >= 27
  ) {
    rhLevel = 'Moderate';
  }

  factors.push({
    name: 'Humidity',

    value:
      `${Math.round(rh)}%`,

    level: rhLevel,

    description:
      rh >= 60
        ? 'Higher humidity reduces the efficiency of sweat evaporation.'
        : 'Humidity currently allows relatively effective evaporative cooling.',

    impactScore:
      Math.round(rh),
  });

  /*
   * Solar radiation
   *
   * IMPORTANT:
   *
   * We do NOT fabricate a radiation value.
   */
  if (
    input.solarRadiation !==
    undefined
  ) {
    const solar =
      Math.max(
        0,
        input.solarRadiation
      );

    let solarLevel:
      FactorAssessment['level'] =
      'Low';

    if (solar >= 800)
      solarLevel = 'Extreme';
    else if (solar >= 600)
      solarLevel = 'Very High';
    else if (solar >= 400)
      solarLevel = 'High';
    else if (solar >= 200)
      solarLevel = 'Moderate';

    factors.push({
      name: 'Solar Radiation',

      value:
        `${Math.round(solar)} W/m²`,

      level: solarLevel,

      description:
        'Measured or externally supplied solar radiation contributes to radiant heat exposure.',

      impactScore:
        Math.min(
          100,
          Math.round(
            (solar / 1000) * 100
          )
        ),
    });
  }

  /*
   * Wind
   */
  let windLevel:
    FactorAssessment['level'] =
    'Low';

  if (wind < 2)
    windLevel = 'High';
  else if (wind < 5)
    windLevel = 'Moderate';

  factors.push({
    name:
      'Wind & Air Flow',

    value:
      `${Math.round(wind)} km/h`,

    level: windLevel,

    description:
      wind < 5
        ? 'Low air movement provides less convective cooling.'
        : 'Air movement can improve convective cooling.',

    impactScore:
      Math.max(
        0,
        Math.min(
          100,
          Math.round(
            100 -
              (wind / 30) *
                80
          )
        )
      ),
  });

  /*
   * Overall thermal load
   */
  let loadLevel:
    FactorAssessment['level'] =
    'Low';

  if (heatStressScore >= 90)
    loadLevel = 'Extreme';
  else if (heatStressScore >= 75)
    loadLevel = 'Very High';
  else if (heatStressScore >= 55)
    loadLevel = 'High';
  else if (heatStressScore >= 30)
    loadLevel = 'Moderate';

  factors.push({
    name:
      'Overall Thermal Load',

    value:
      `${heatStressScore}/100`,

    level: loadLevel,

    description:
      'Combined output of the trained thermal-stress model.',

    impactScore:
      heatStressScore,
  });

  /* =======================================================
     HUMAN EXPLANATION
     ======================================================= */

  let whyExplanation =
    '';

  if (
    riskLevel === 'Extreme' ||
    riskLevel === 'Very High'
  ) {
    whyExplanation =
      `The model estimates a high environmental thermal load based on ${Math.round(temp)}°C temperature, ${Math.round(rh)}% relative humidity and ${Math.round(wind)} km/h wind. Prolonged strenuous exposure should be avoided or managed with frequent cooling breaks.`;
  } else if (
    riskLevel === 'High'
  ) {
    whyExplanation =
      `The combination of ${Math.round(temp)}°C temperature and ${Math.round(rh)}% humidity is producing elevated thermal stress. Outdoor work may still be possible, but hydration, shade and recovery breaks become important.`;
  } else if (
    riskLevel === 'Moderate'
  ) {
    whyExplanation =
      `The current conditions create some thermal strain, but they are not automatically a reason to remain indoors. Normal outdoor activity may be manageable with hydration and periodic cooling.`;
  } else {
    whyExplanation =
      `The current combination of temperature, humidity and wind produces a relatively low environmental thermal load.`;
  }

  return {
    heatStressScore,

    riskLevel,

    predictedUtci,

    predictedWbgt,

    predictedHeatIndex:
      heatIndex,

    headline,

    physiologicalSummary,

    contributingFactors:
      factors,

    whyExplanation,

    modelVersion:
      trainedModel.modelVersion,

    predictionTimestamp:
      new Date().toISOString(),
  };
}

/* =========================================================
   MODEL INFORMATION
   ========================================================= */

export function getModelValidationInfo():
  ModelValidationInfo {
  return {
    modelVersion:
      trainedModel.modelVersion,

    modelType:
      trainedModel.modelType,

    trainedAt:
      trainedModel.trainedAt,

    datasetName:
      trainedModel.datasetMetadata
        .name,

    totalRecords:
      trainedModel.datasetMetadata
        .totalRecords,

    trainingPeriod:
      trainedModel.datasetMetadata
        .trainingPeriod,

    validationPeriod:
      trainedModel.datasetMetadata
        .validationPeriod,

    testPeriod:
      trainedModel.datasetMetadata
        .testPeriod,

    testMae:
      trainedModel.testMetrics
        .mae,

    testRmse:
      trainedModel.testMetrics
        .rmse,

    testR2:
      trainedModel.testMetrics
        .r2,

    featureImportances:
      trainedModel.featureImportances
        .map((item) => ({
          feature:
            item.feature,

          relativePercent:
            item.relativePercent,

          unit:
            getFeatureUnit(
              item.feature
            ),

          rawWeight:
            item.rawWeight,
        })),

    targetDefinition:
      trainedModel.targetDefinition,
  };
}

/* =========================================================
   FEATURE UNITS
   ========================================================= */

function getFeatureUnit(
  feature: string
): string {
  switch (feature) {
    case 'temperature':
      return '°C';

    case 'humidity':
      return '%';

    case 'dewPoint':
      return '°C';

    case 'windSpeed':
      return 'km/h';

    case 'windDirection':
      return 'degrees';

    case 'pressure':
      return 'hPa';

    case 'vaporPressure':
      return 'kPa';

    case 'tempHumidityInteraction':
      return '°C·%';

    case 'apparentTemperature':
      return '°C';

    case 'hourSin':
    case 'hourCos':
    case 'monthSin':
    case 'monthCos':
      return 'normalized';

    default:
      return '';
  }
}