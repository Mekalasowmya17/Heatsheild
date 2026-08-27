import fs from 'fs';
import path from 'path';

interface WeatherRecord {
  time: string;
  date: Date;

  year: number;
  month: number;
  hour: number;

  temperature: number;
  humidity: number;
  dewPoint: number;
  windSpeed: number;
  windDirection: number;
  pressure: number;

  vaporPressure: number;
  tempHumidityInteraction: number;
  apparentTemperature: number;

  targetStress: number;
}

interface Scaler {
  means: number[];
  stds: number[];
}

interface Model {
  weights: number[];
  bias: number;
}

const DATA_PATH = path.join(
  process.cwd(),
  'src',
  'MLdata',
  'delhi weather data.csv'
);

const OUTPUT_PATH = path.join(
  process.cwd(),
  'src',
  'data',
  'trained_ml_model.json'
);

/* =========================================================
   PHYSICS
   ========================================================= */

function saturationVaporPressure(
  tempC: number
): number {
  return (
    0.61078 *
    Math.exp(
      (17.27 * tempC) /
        (tempC + 237.3)
    )
  );
}

function calculateVaporPressure(
  tempC: number,
  rh: number
): number {
  return (
    saturationVaporPressure(tempC) *
    (Math.max(0, Math.min(100, rh)) / 100)
  );
}

function calculateApparentTemperature(
  tempC: number,
  rh: number
): number {
  const e =
    calculateVaporPressure(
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
   THERMAL STRESS TARGET
   =========================================================
   
   This is a physics-informed environmental
   heat-stress target.

   IMPORTANT:
   It is NOT clinical ground truth.

   Design goal:
   - Comfortable/moderate conditions should
     NOT automatically become High Risk.
   - Temperature is the main driver.
   - Humidity increases physiological load.
   - High wind provides cooling.
   ========================================================= */

function calculateThermalStressTarget(
  tempC: number,
  rh: number,
  windKmh: number
): number {

  /*
   * Temperature load.
   *
   * Below 25°C:
   * essentially no temperature penalty.
   *
   * Above 25°C:
   * increasing environmental heat load.
   */
  const temperatureLoad =
    Math.max(
      0,
      tempC - 25
    ) * 4.0;

  /*
   * Humidity load.
   *
   * Humidity below 50% does not
   * add significant extra load.
   */
  const humidityLoad =
    Math.max(
      0,
      rh - 50
    ) * 0.35;

  /*
   * Hot + humid interaction.
   *
   * This becomes important mainly
   * when temperature exceeds 28°C.
   */
  const hotHumidInteraction =
    Math.max(
      0,
      tempC - 28
    ) *
    (rh / 100) *
    4.0;

  /*
   * Wind cooling.
   *
   * Cap the cooling contribution so
   * extreme wind cannot produce
   * unrealistic negative stress.
   */
  const windCooling =
    Math.min(
      15,
      Math.max(
        0,
        windKmh
      ) * 0.40
    );

  const rawScore =
    temperatureLoad +
    humidityLoad +
    hotHumidInteraction -
    windCooling;

  return Math.round(
    Math.max(
      0,
      Math.min(
        100,
        rawScore
      )
    ) * 100
  ) / 100;
}

/* =========================================================
   CSV PARSER
   ========================================================= */

function parseCsvLine(
  line: string
): string[] {

  const result: string[] = [];

  let current = '';
  let insideQuotes = false;

  for (
    let i = 0;
    i < line.length;
    i++
  ) {
    const char =
      line[i];

    if (
      char === '"'
    ) {
      insideQuotes =
        !insideQuotes;

      continue;
    }

    if (
      char === ',' &&
      !insideQuotes
    ) {
      result.push(
        current.trim()
      );

      current = '';
    } else {
      current += char;
    }
  }

  result.push(
    current.trim()
  );

  return result;
}

/* =========================================================
   DATE PARSER
   ========================================================= */

function parseDatasetDate(
  value: string
): Date | null {

  /*
   * Dataset format:
   *
   * DD-MM-YYYY HH:mm
   *
   * Example:
   * 01-01-2008 00:00
   */

  const match =
    value.match(
      /^(\d{2})-(\d{2})-(\d{4})\s+(\d{2}):(\d{2})$/
    );

  if (!match) {
    return null;
  }

  const day =
    Number(match[1]);

  const month =
    Number(match[2]);

  const year =
    Number(match[3]);

  const hour =
    Number(match[4]);

  const minute =
    Number(match[5]);

  const date =
    new Date(
      year,
      month - 1,
      day,
      hour,
      minute
    );

  /*
   * Prevent JavaScript from silently
   * normalizing invalid dates.
   */
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day ||
    date.getHours() !== hour ||
    date.getMinutes() !== minute
  ) {
    return null;
  }

  return date;
}

/* =========================================================
   LOAD DATASET
   ========================================================= */

function loadDataset(): {
  records: WeatherRecord[];
  rawRows: number;
  rejectedDate: number;
  rejectedTemperature: number;
  rejectedRange: number;
} {

  if (
    !fs.existsSync(
      DATA_PATH
    )
  ) {
    throw new Error(
      `Dataset not found:\n${DATA_PATH}`
    );
  }

  /*
   * The CSV contains the ° character.
   * latin1 safely preserves the file's
   * Windows-style character encoding.
   */
  const text =
    fs.readFileSync(
      DATA_PATH
    ).toString(
      'latin1'
    );

  const lines =
    text.split(/\r?\n/);

  /*
   * Remove empty lines.
   */
  const dataLines =
    lines.filter(
      line =>
        line.trim().length > 0
    );

  if (
    dataLines.length < 2
  ) {
    throw new Error(
      'Dataset contains no data rows.'
    );
  }

  const header =
    parseCsvLine(
      dataLines[0]
    );

  const columnIndex:
    Record<string, number> = {};

  header.forEach(
    (name, index) => {
      columnIndex[
        name.trim()
      ] = index;
    }
  );

  const requiredColumns = [
    'time',
    'temp (°C)',
    'Dew Point  (°C)',
    'Relative Humidity (%)',
    'Average Wind Speed (km/h)',
    'Wind (From) Direction (Degrees)',
    'Sea-Level Air Pressure (hPa)',
  ];

  for (
    const column of requiredColumns
  ) {
    if (
      columnIndex[column] ===
      undefined
    ) {
      throw new Error(
        `Missing dataset column: ${column}`
      );
    }
  }

  const records:
    WeatherRecord[] = [];

  let rejectedDate = 0;
  let rejectedTemperature = 0;
  let rejectedRange = 0;

  /*
   * Dataset medians / sensible
   * fallback values determined
   * from the actual dataset.
   */
  const DEFAULT_HUMIDITY = 68.23;
  const DEFAULT_WIND = 5.61;

  for (
    let i = 1;
    i < dataLines.length;
    i++
  ) {

    const line =
      dataLines[i];

    const parts =
      parseCsvLine(line);

    const timeText =
      parts[
        columnIndex['time']
      ];

    if (
      !timeText
    ) {
      rejectedDate++;
      continue;
    }

    const date =
      parseDatasetDate(
        timeText
      );

    if (!date) {
      rejectedDate++;
      continue;
    }

    const temperature =
      Number(
        parts[
          columnIndex[
            'temp (°C)'
          ]
        ]
      );

    const humidity =
      Number(
        parts[
          columnIndex[
            'Relative Humidity (%)'
          ]
        ]
      );

    const dewPoint =
      Number(
        parts[
          columnIndex[
            'Dew Point  (°C)'
          ]
        ]
      );

    const windSpeed =
      Number(
        parts[
          columnIndex[
            'Average Wind Speed (km/h)'
          ]
        ]
      );

    const windDirection =
      Number(
        parts[
          columnIndex[
            'Wind (From) Direction (Degrees)'
          ]
        ]
      );

    const pressure =
      Number(
        parts[
          columnIndex[
            'Sea-Level Air Pressure (hPa)'
          ]
        ]
      );

    /*
     * Temperature is required.
     *
     * We do not fabricate temperature.
     */
    if (
      !Number.isFinite(
        temperature
      )
    ) {
      rejectedTemperature++;
      continue;
    }

    /*
     * Missing humidity and wind are
     * filled with dataset-derived
     * fallback values.
     */
    const safeHumidity =
      Number.isFinite(
        humidity
      )
        ? humidity
        : DEFAULT_HUMIDITY;

    const safeWindSpeed =
      Number.isFinite(
        windSpeed
      )
        ? windSpeed
        : DEFAULT_WIND;

    /*
     * Physical validation.
     */
    if (
      temperature < -30 ||
      temperature > 60
    ) {
      rejectedRange++;
      continue;
    }

    if (
      safeHumidity < 0 ||
      safeHumidity > 100
    ) {
      rejectedRange++;
      continue;
    }

    if (
      safeWindSpeed < 0 ||
      safeWindSpeed > 200
    ) {
      rejectedRange++;
      continue;
    }

    /*
     * Optional values.
     */
    const safeDewPoint =
      Number.isFinite(
        dewPoint
      )
        ? dewPoint
        : temperature - 5;

    const safeWindDirection =
      Number.isFinite(
        windDirection
      )
        ? windDirection
        : 0;

    const safePressure =
      Number.isFinite(
        pressure
      )
        ? pressure
        : 1013.25;

    /*
     * Derived features.
     */
    const vapor =
      calculateVaporPressure(
        temperature,
        safeHumidity
      );

    const apparent =
      calculateApparentTemperature(
        temperature,
        safeHumidity
      );

    const interaction =
      (
        temperature *
        safeHumidity
      ) / 100;

    /*
     * Physics-informed target.
     */
    const target =
      calculateThermalStressTarget(
        temperature,
        safeHumidity,
        safeWindSpeed
      );

    records.push({
      time: timeText,

      date,

      year:
        date.getFullYear(),

      month:
        date.getMonth() + 1,

      hour:
        date.getHours(),

      temperature,

      humidity:
        safeHumidity,

      dewPoint:
        safeDewPoint,

      windSpeed:
        safeWindSpeed,

      windDirection:
        safeWindDirection,

      pressure:
        safePressure,

      vaporPressure:
        vapor,

      tempHumidityInteraction:
        interaction,

      apparentTemperature:
        apparent,

      targetStress:
        target,
    });
  }

  /*
   * Chronological sorting using
   * the already parsed Date object.
   */
  records.sort(
    (a, b) =>
      a.date.getTime() -
      b.date.getTime()
  );

  return {
    records,
    rawRows:
      dataLines.length - 1,
    rejectedDate,
    rejectedTemperature,
    rejectedRange,
  };
}

/* =========================================================
   FEATURES
   ========================================================= */

const FEATURE_NAMES = [
  'temperature',
  'humidity',
  'dewPoint',
  'windSpeed',
  'windDirection',
  'pressure',
  'vaporPressure',
  'tempHumidityInteraction',
  'apparentTemperature',
  'hourSin',
  'hourCos',
  'monthSin',
  'monthCos',
];

function extractFeatures(
  record: WeatherRecord
): number[] {

  const hourAngle =
    (
      2 *
      Math.PI *
      record.hour
    ) / 24;

  const monthAngle =
    (
      2 *
      Math.PI *
      (record.month - 1)
    ) / 12;

  return [
    record.temperature,
    record.humidity,
    record.dewPoint,
    record.windSpeed,
    record.windDirection,
    record.pressure,
    record.vaporPressure,
    record.tempHumidityInteraction,
    record.apparentTemperature,

    Math.sin(hourAngle),
    Math.cos(hourAngle),

    Math.sin(monthAngle),
    Math.cos(monthAngle),
  ];
}

/* =========================================================
   SCALER
   ========================================================= */

function computeScaler(
  X: number[][]
): Scaler {

  const featureCount =
    X[0].length;

  const means =
    new Array(
      featureCount
    ).fill(0);

  const stds =
    new Array(
      featureCount
    ).fill(0);

  for (
    const row of X
  ) {
    for (
      let j = 0;
      j < featureCount;
      j++
    ) {
      means[j] +=
        row[j];
    }
  }

  for (
    let j = 0;
    j < featureCount;
    j++
  ) {
    means[j] /=
      X.length;
  }

  for (
    const row of X
  ) {
    for (
      let j = 0;
      j < featureCount;
      j++
    ) {
      const diff =
        row[j] -
        means[j];

      stds[j] +=
        diff * diff;
    }
  }

  for (
    let j = 0;
    j < featureCount;
    j++
  ) {
    stds[j] =
      Math.sqrt(
        stds[j] /
        X.length
      );

    if (
      !Number.isFinite(
        stds[j]
      ) ||
      stds[j] === 0
    ) {
      stds[j] = 1;
    }
  }

  return {
    means,
    stds,
  };
}

function scaleFeatures(
  X: number[][],
  scaler: Scaler
): number[][] {

  return X.map(
    row =>
      row.map(
        (value, index) =>
          (
            value -
            scaler.means[index]
          ) /
          scaler.stds[index]
      )
  );
}

/* =========================================================
   RIDGE REGRESSION
   ========================================================= */

function trainRidge(
  X: number[][],
  y: number[],
  lambda = 0.1,
  epochs = 500,
  learningRate = 0.03
): Model {

  const featureCount =
    X[0].length;

  const weights =
    new Array(
      featureCount
    ).fill(0);

  let bias =
    y.reduce(
      (sum, value) =>
        sum + value,
      0
    ) / y.length;

  for (
    let epoch = 0;
    epoch < epochs;
    epoch++
  ) {

    const gradients =
      new Array(
        featureCount
      ).fill(0);

    let biasGradient = 0;

    for (
      let i = 0;
      i < X.length;
      i++
    ) {

      let prediction =
        bias;

      for (
        let j = 0;
        j < featureCount;
        j++
      ) {
        prediction +=
          weights[j] *
          X[i][j];
      }

      const error =
        prediction -
        y[i];

      biasGradient +=
        error;

      for (
        let j = 0;
        j < featureCount;
        j++
      ) {
        gradients[j] +=
          error *
          X[i][j];
      }
    }

    bias -=
      learningRate *
      (
        biasGradient /
        X.length
      );

    for (
      let j = 0;
      j < featureCount;
      j++
    ) {

      const gradient =
        (
          gradients[j] /
          X.length
        ) +
        lambda *
        weights[j];

      weights[j] -=
        learningRate *
        gradient;
    }
  }

  return {
    weights,
    bias,
  };
}

/* =========================================================
   PREDICTION
   ========================================================= */

function predict(
  X: number[][],
  model: Model,
  scaler: Scaler
): number[] {

  const scaled =
    scaleFeatures(
      X,
      scaler
    );

  return scaled.map(
    row => {

      let prediction =
        model.bias;

      for (
        let j = 0;
        j < model.weights.length;
        j++
      ) {
        prediction +=
          model.weights[j] *
          row[j];
      }

      return Math.max(
        0,
        Math.min(
          100,
          prediction
        )
      );
    }
  );
}

/* =========================================================
   METRICS
   ========================================================= */

function evaluate(
  actual: number[],
  predicted: number[]
) {

  const n =
    actual.length;

  let absoluteError = 0;
  let squaredError = 0;

  const mean =
    actual.reduce(
      (sum, value) =>
        sum + value,
      0
    ) / n;

  let totalVariance = 0;

  for (
    let i = 0;
    i < n;
    i++
  ) {

    const error =
      predicted[i] -
      actual[i];

    absoluteError +=
      Math.abs(error);

    squaredError +=
      error * error;

    const difference =
      actual[i] -
      mean;

    totalVariance +=
      difference *
      difference;
  }

  const mae =
    absoluteError /
    n;

  const rmse =
    Math.sqrt(
      squaredError /
      n
    );

  const r2 =
    1 -
    squaredError /
    Math.max(
      totalVariance,
      1e-12
    );

  return {
    mae,
    rmse,
    r2,
  };
}

/* =========================================================
   FEATURE IMPORTANCE
   ========================================================= */

function calculateFeatureImportances(
  model: Model
) {

  const items =
    FEATURE_NAMES.map(
      (feature, index) => ({
        feature,

        rawWeight:
          model.weights[index],

        absoluteWeight:
          Math.abs(
            model.weights[index]
          ),
      })
    );

  const total =
    items.reduce(
      (sum, item) =>
        sum +
        item.absoluteWeight,
      0
    ) || 1;

  return items
    .map(
      item => ({
        feature:
          item.feature,

        relativePercent:
          Math.round(
            (
              item.absoluteWeight /
              total
            ) *
            1000
          ) / 10,

        rawWeight:
          Number(
            item.rawWeight.toFixed(
              6
            )
          ),
      })
    )
    .sort(
      (a, b) =>
        b.relativePercent -
        a.relativePercent
    );
}

/* =========================================================
   MAIN
   ========================================================= */

function main() {

  console.log(
    '\n========================================'
  );

  console.log(
    ' HeatShield AI - ML Training'
  );

  console.log(
    ' Real Delhi Weather Dataset'
  );

  console.log(
    '========================================\n'
  );

  const dataset =
    loadDataset();

  const records =
    dataset.records;

  console.log(
    '\n=== DATA QUALITY REPORT ==='
  );

  console.log(
    `Raw rows: ${dataset.rawRows}`
  );

  console.log(
    `Accepted rows: ${records.length}`
  );

  console.log(
    `Rejected date rows: ${dataset.rejectedDate}`
  );

  console.log(
    `Rejected temperature rows: ${dataset.rejectedTemperature}`
  );

  console.log(
    `Rejected range rows: ${dataset.rejectedRange}`
  );

  console.log(
    `Total rejected: ${
      dataset.rejectedDate +
      dataset.rejectedTemperature +
      dataset.rejectedRange
    }`
  );

  console.log(
    `Start: ${records[0].time}`
  );

  console.log(
    `End: ${
      records[
        records.length - 1
      ].time
    }`
  );

  if (
    records.length <
    1000
  ) {
    throw new Error(
      'Not enough valid records for training.'
    );
  }

  /*
   * Chronological split.
   *
   * Training:
   * 2008-2020
   *
   * Validation:
   * 2021-2022
   *
   * Test:
   * 2023-2025
   */
  const trainingRecords =
    records.filter(
      record =>
        record.year <= 2020
    );

  const validationRecords =
    records.filter(
      record =>
        record.year >= 2021 &&
        record.year <= 2022
    );

  const testRecords =
    records.filter(
      record =>
        record.year >= 2023
    );

  console.log(
    '\n=== CHRONOLOGICAL SPLIT ==='
  );

  console.log(
    `Training:   ${trainingRecords.length}`
  );

  console.log(
    `Validation: ${validationRecords.length}`
  );

  console.log(
    `Test:       ${testRecords.length}`
  );

  const XTrain =
    trainingRecords.map(
      extractFeatures
    );

  const yTrain =
    trainingRecords.map(
      record =>
        record.targetStress
    );

  const XValidation =
    validationRecords.map(
      extractFeatures
    );

  const yValidation =
    validationRecords.map(
      record =>
        record.targetStress
    );

  const XTest =
    testRecords.map(
      extractFeatures
    );

  const yTest =
    testRecords.map(
      record =>
        record.targetStress
    );

  /*
   * IMPORTANT:
   *
   * Fit the scaler ONLY using
   * training data.
   */
  const scaler =
    computeScaler(
      XTrain
    );

  const scaledTrain =
    scaleFeatures(
      XTrain,
      scaler
    );

  console.log(
    '\nTraining Ridge regression...'
  );

  const model =
    trainRidge(
      scaledTrain,
      yTrain,
      0.1,
      500,
      0.03
    );

  const validationPredictions =
    predict(
      XValidation,
      model,
      scaler
    );

  const testPredictions =
    predict(
      XTest,
      model,
      scaler
    );

  const validationMetrics =
    evaluate(
      yValidation,
      validationPredictions
    );

  const testMetrics =
    evaluate(
      yTest,
      testPredictions
    );

  console.log(
    '\n=== MODEL EVALUATION ==='
  );

  console.log(
    '\nValidation'
  );

  console.log(
    `MAE:  ${validationMetrics.mae.toFixed(3)}`
  );

  console.log(
    `RMSE: ${validationMetrics.rmse.toFixed(3)}`
  );

  console.log(
    `R²:   ${validationMetrics.r2.toFixed(4)}`
  );

  console.log(
    '\nUnseen Test Data'
  );

  console.log(
    `MAE:  ${testMetrics.mae.toFixed(3)}`
  );

  console.log(
    `RMSE: ${testMetrics.rmse.toFixed(3)}`
  );

  console.log(
    `R²:   ${testMetrics.r2.toFixed(4)}`
  );

  const featureImportances =
    calculateFeatureImportances(
      model
    );

  console.log(
    '\n=== FEATURE IMPORTANCE ==='
  );

  featureImportances.forEach(
    (item, index) => {
      console.log(
        `${index + 1}. ${item.feature}: ${item.relativePercent}%`
      );
    }
  );

  /*
   * Create model artifact.
   */
  const modelArtifact = {
    modelVersion:
      'HeatShield-ML-v4-Delhi-Weather',

    modelType:
      'Ridge Regression Physics-Informed Thermal Stress Predictor',

    targetDefinition:
      'Physics-informed environmental thermal stress score based on temperature, relative humidity, wind cooling, and their interaction. This is not clinical ground truth.',

    datasetMetadata: {
      name:
        'Delhi Weather Dataset',

      path:
        'src/MLdata/delhi weather data.csv',

      totalRecords:
        records.length,

      originalRows:
        dataset.rawRows,

      trainingPeriod:
        '2008-2020',

      validationPeriod:
        '2021-2022',

      testPeriod:
        '2023-2025',

      trainingRecords:
        trainingRecords.length,

      validationRecords:
        validationRecords.length,

      testRecords:
        testRecords.length,
    },

    inputFeatures:
      FEATURE_NAMES,

    featureImportances,

    validationMetrics: {
      mae:
        Number(
          validationMetrics.mae.toFixed(
            4
          )
        ),

      rmse:
        Number(
          validationMetrics.rmse.toFixed(
            4
          )
        ),

      r2:
        Number(
          validationMetrics.r2.toFixed(
            4
          )
        ),
    },

    testMetrics: {
      mae:
        Number(
          testMetrics.mae.toFixed(
            4
          )
        ),

      rmse:
        Number(
          testMetrics.rmse.toFixed(
            4
          )
        ),

      r2:
        Number(
          testMetrics.r2.toFixed(
            4
          )
        ),
    },

    scaler: {
      means:
        scaler.means.map(
          value =>
            Number(
              value.toFixed(
                8
              )
            )
        ),

      stds:
        scaler.stds.map(
          value =>
            Number(
              value.toFixed(
                8
              )
            )
        ),
    },

    weights: {
      values:
        model.weights.map(
          value =>
            Number(
              value.toFixed(
                8
              )
            )
        ),

      bias:
        Number(
          model.bias.toFixed(
            8
          )
        ),
    },

    limitations: [
      'The dataset does not contain measured solar radiation.',
      'Solar radiation is not fabricated as an ML input.',
      'The thermal-stress target is physics-informed and is not clinical ground truth.',
      'The model is trained on Delhi weather data and should not be interpreted as a universal physiological model for every location.',
    ],

    trainedAt:
      new Date().toISOString(),
  };

  fs.mkdirSync(
    path.dirname(
      OUTPUT_PATH
    ),
    {
      recursive: true,
    }
  );

  fs.writeFileSync(
    OUTPUT_PATH,
    JSON.stringify(
      modelArtifact,
      null,
      2
    ),
    'utf8'
  );

  console.log(
    '\nModel saved to:'
  );

  console.log(
    OUTPUT_PATH
  );

  console.log(
    '\nTraining completed successfully.'
  );
}

try {
  main();
} catch (error) {

  console.error(
    '\nTraining failed:'
  );

  console.error(
    error
  );

  process.exit(1);
}