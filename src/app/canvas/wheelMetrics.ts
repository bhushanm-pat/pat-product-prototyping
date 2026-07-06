export type WheelMetrics = {
  x: number
  y: number
  r: number
  paddingTop: number
  border: {
    w: number
    layer1W: number
    layer2W: number
    layer3W: number
    lightsR: number
  }
  button: {
    outerR: number
    innerR: number
    imageR: number
  }
  content: {
    r: number
  }
  pointer: {
    x: number
    y: number
    r1: number
    r2: number
    r3: number
    r4: number
    r5: number
    y1: number
    y2: number
    y3: number
    shift: number
    imageH: number
    imageYShift: number
  }
}

type WheelMetricValue = number | WheelMetricValue[] | { [key: string]: WheelMetricValue }

interface BuildWheelMetricsParams {
  canvasWidth: number
  canvasHeight: number
  dpr: number
  scaleRatio: number
}

/** Creates an unscaled wheel metrics object with production canvas defaults. */
export function createWheelMetrics(): WheelMetrics {
  return {
    x: 0,
    y: 0,
    r: 0,
    paddingTop: 0,
    border: {
      w: 0,
      layer1W: 2,
      layer2W: 16,
      layer3W: 2,
      lightsR: 5,
    },
    button: {
      outerR: 45,
      innerR: 37,
      imageR: 39,
    },
    content: {
      r: 0,
    },
    pointer: {
      x: 0,
      y: 25,
      r1: 21,
      r2: 18,
      r3: 16,
      r4: 8,
      r5: 6,
      y1: 59,
      y2: 56,
      y3: 53,
      shift: 5,
      imageH: 62,
      imageYShift: 16,
    },
  }
}

function scaleMetricValue(value: WheelMetricValue, scale: number): WheelMetricValue {
  if (Array.isArray(value)) {
    return value.map((item) => scaleMetricValue(item, scale))
  }

  if (typeof value === 'number') {
    return value * scale
  }

  Object.keys(value).forEach((key) => {
    const metricValue = value[key]
    if (metricValue !== undefined) {
      value[key] = scaleMetricValue(metricValue, scale)
    }
  })

  return value
}

function scaleWheelMetricDefaults(metrics: WheelMetrics, scale: number): void {
  scaleMetricValue(metrics, scale)
}

/** Builds a fresh scaled metrics object for the current canvas dimensions. */
export function buildWheelMetrics({
  canvasWidth,
  canvasHeight,
  dpr,
  scaleRatio,
}: BuildWheelMetricsParams): WheelMetrics {
  const metrics = createWheelMetrics()
  scaleWheelMetricDefaults(metrics, dpr * scaleRatio)

  const canvasR = canvasWidth / 2
  const { border } = metrics
  const borderW = border.layer1W + border.layer2W + border.layer3W

  metrics.paddingTop = canvasHeight - canvasWidth
  metrics.x = canvasR
  metrics.y = canvasR + metrics.paddingTop
  metrics.r = canvasR
  metrics.border.w = borderW
  metrics.content.r = canvasR - borderW
  metrics.pointer.x = canvasR

  return metrics
}
