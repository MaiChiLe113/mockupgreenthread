// Mock data generator for wastewater sensors

export interface SensorReading {
  id: string
  name: string
  nameVi: string
  value: number
  unit: string
  threshold: {
    min?: number
    max?: number
    label: string
  }
  status: 'compliant' | 'violation'
  lastUpdated: Date
}

export interface HistoricalDataPoint {
  timestamp: Date
  ph: number
  dissolvedOxygen: number
  turbidity: number
  conductivity: number
  flowRate: number
}

export interface AIExplanation {
  id: string
  sensor: string
  timestamp: Date
  value: number
  status: 'normal' | 'anomaly'
  factors: {
    factor: string
    impact: 'high' | 'medium' | 'low'
    description: string
  }[]
}

export interface AIRecommendation {
  id: string
  sensor: string
  priority: 'critical' | 'high' | 'medium' | 'low'
  issue: string
  recommendation: string
  steps: string[]
  estimatedImpact: string
}

// Generate realistic sensor value with fluctuation and occasional violations
export const generateSensorValue = (
  baseValue: number,
  min: number,
  max: number,
  fluctuation: number = 0.05,
  violationProbability: number = 0.15 // 15% chance of violation
): number => {
  // Occasionally create violations to demonstrate real operational challenges
  const shouldViolate = Math.random() < violationProbability

  if (shouldViolate) {
    // Generate values that exceed thresholds
    const exceedance = Math.random() * 0.2 // 0-20% beyond threshold
    if (Math.random() < 0.5 && min > 0) {
      // Below minimum threshold
      return min * (1 - exceedance)
    } else {
      // Above maximum threshold
      return max * (1 + exceedance)
    }
  }

  const randomChange = (Math.random() - 0.5) * 2 * fluctuation * baseValue
  const newValue = baseValue + randomChange
  return Math.max(min * 0.9, Math.min(max * 1.1, newValue))
}

// Generate current sensor readings
export const generateSensorReadings = (previousReadings?: SensorReading[]): SensorReading[] => {
  const now = new Date()

  const baseValues = {
    ph: previousReadings?.[0]?.value ?? 7.2,
    dissolvedOxygen: previousReadings?.[1]?.value ?? 6.5,
    turbidity: previousReadings?.[2]?.value ?? 35,
    conductivity: previousReadings?.[3]?.value ?? 2100,
    flowRate: previousReadings?.[4]?.value ?? 75
  }

  const readings: SensorReading[] = [
    {
      id: 'ph',
      name: 'pH Level',
      nameVi: 'Độ pH',
      value: generateSensorValue(baseValues.ph, 4, 11, 0.03),
      unit: '',
      threshold: { min: 5.5, max: 8.5, label: '5.5 - 8.5' },
      status: 'compliant',
      lastUpdated: now
    },
    {
      id: 'dissolvedOxygen',
      name: 'Dissolved Oxygen',
      nameVi: 'Oxy Hòa Tan',
      value: generateSensorValue(baseValues.dissolvedOxygen, 0, 15, 0.08),
      unit: 'mg/L',
      threshold: { min: 5, label: '≥ 5 mg/L' },
      status: 'compliant',
      lastUpdated: now
    },
    {
      id: 'turbidity',
      name: 'Turbidity',
      nameVi: 'Độ Đục',
      value: generateSensorValue(baseValues.turbidity, 0, 100, 0.1),
      unit: 'NTU',
      threshold: { max: 50, label: '≤ 50 NTU' },
      status: 'compliant',
      lastUpdated: now
    },
    {
      id: 'conductivity',
      name: 'Conductivity',
      nameVi: 'Độ Dẫn Điện',
      value: generateSensorValue(baseValues.conductivity, 0, 5000, 0.05),
      unit: 'µS/cm',
      threshold: { max: 3000, label: '≤ 3000 µS/cm' },
      status: 'compliant',
      lastUpdated: now
    },
    {
      id: 'flowRate',
      name: 'Flow Rate',
      nameVi: 'Lưu Lượng',
      value: generateSensorValue(baseValues.flowRate, 0, 150, 0.07),
      unit: 'm³/h',
      threshold: { max: 100, label: '≤ 100 m³/h' },
      status: 'compliant',
      lastUpdated: now
    }
  ]

  // Determine compliance status
  readings.forEach(reading => {
    const { value, threshold } = reading
    const isCompliant =
      (threshold.min === undefined || value >= threshold.min) &&
      (threshold.max === undefined || value <= threshold.max)
    reading.status = isCompliant ? 'compliant' : 'violation'
  })

  return readings
}

// Generate historical data
export const generateHistoricalData = (days: number): HistoricalDataPoint[] => {
  const data: HistoricalDataPoint[] = []
  const now = new Date()
  const pointsPerDay = 24 // One reading per hour

  for (let i = days * pointsPerDay; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 60 * 60 * 1000)

    // Add some trending and cyclical patterns
    const hourOfDay = timestamp.getHours()
    const dayOffset = Math.sin((i / (pointsPerDay * 7)) * Math.PI * 2) * 0.3
    const dailyCycle = Math.sin((hourOfDay / 24) * Math.PI * 2) * 0.2

    data.push({
      timestamp,
      ph: 7.2 + dayOffset + dailyCycle + (Math.random() - 0.5) * 0.3,
      dissolvedOxygen: 6.5 + dayOffset * 2 - dailyCycle + (Math.random() - 0.5) * 0.8,
      turbidity: 35 + dayOffset * 10 + dailyCycle * 5 + (Math.random() - 0.5) * 5,
      conductivity: 2100 + dayOffset * 200 + dailyCycle * 100 + (Math.random() - 0.5) * 150,
      flowRate: 75 + dayOffset * 15 - dailyCycle * 10 + (Math.random() - 0.5) * 8
    })
  }

  return data
}

// Generate AI explanations
export const generateAIExplanations = (): AIExplanation[] => {
  return [
    {
      id: '1',
      sensor: 'pH Level',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      value: 8.9,
      status: 'anomaly',
      factors: [
        {
          factor: 'Alkali Dosing Rate',
          impact: 'high',
          description: 'Alkaline chemical dosing increased by 18% in the last cycle, contributing to elevated pH levels above optimal range.'
        },
        {
          factor: 'Incoming Wastewater Composition',
          impact: 'medium',
          description: 'Batch processing of navy blue dyes detected with higher base content than standard formulations.'
        },
        {
          factor: 'Neutralization Tank Performance',
          impact: 'low',
          description: 'Acid metering pump operating at 92% efficiency, slightly below target performance.'
        }
      ]
    },
    {
      id: '2',
      sensor: 'Turbidity',
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
      value: 58,
      status: 'anomaly',
      factors: [
        {
          factor: 'Coagulant Efficiency',
          impact: 'high',
          description: 'Polymer coagulant showing reduced flocculation performance, likely due to temperature variation in storage.'
        },
        {
          factor: 'Settling Tank Retention Time',
          impact: 'high',
          description: 'Flow rate spike reduced settling time from 4.2 hours to 3.1 hours, insufficient for complete particle settling.'
        },
        {
          factor: 'Textile Fiber Content',
          impact: 'medium',
          description: 'Increased synthetic fiber particles detected from polyester dyeing process.'
        }
      ]
    },
    {
      id: '3',
      sensor: 'Conductivity',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
      value: 2850,
      status: 'normal',
      factors: [
        {
          factor: 'Salt-Based Dye Fixation',
          impact: 'medium',
          description: 'Reactive dye processes using sodium sulfate at standard concentrations (60g/L).'
        },
        {
          factor: 'Water Recycling Rate',
          impact: 'low',
          description: 'Reverse osmosis system operating at 78% recovery, maintaining ionic balance.'
        }
      ]
    }
  ]
}

// Generate AI recommendations
export const generateAIRecommendations = (): AIRecommendation[] => {
  return [
    {
      id: '1',
      sensor: 'pH Level',
      priority: 'high',
      issue: 'pH trending above 8.5 threshold - Risk of QCVN 40:2025 non-compliance',
      recommendation: 'Reduce alkaline chemical dosing and enhance acid neutralization',
      steps: [
        'Reduce NaOH dosing rate by 12% in the dyeing preparation stage',
        'Increase H₂SO₄ metering pump speed by 15% in neutralization tank',
        'Implement pH cascade control with ±0.2 tolerance band',
        'Schedule coagulation after pH adjustment to prevent re-alkalinization'
      ],
      estimatedImpact: 'Expected pH reduction to 7.2-7.8 range within 3-4 hours. Compliance rate improvement from 78% to 95%.'
    },
    {
      id: '2',
      sensor: 'Turbidity',
      priority: 'critical',
      issue: 'Turbidity exceeding 50 NTU limit - Immediate regulatory violation',
      recommendation: 'Optimize coagulation-flocculation and increase retention time',
      steps: [
        'Increase polyaluminum chloride (PAC) dosage from 80 ppm to 110 ppm',
        'Add anionic polymer flocculant at 2-3 ppm for enhanced particle bridging',
        'Reduce inlet flow rate by 18% to extend settling tank retention to 4.5 hours',
        'Inspect and clean lamella plate settlers to remove accumulated sludge',
        'Consider pH adjustment to 6.5-7.0 for optimal coagulation'
      ],
      estimatedImpact: 'Turbidity reduction to 25-35 NTU expected within 6-8 hours. Prevents potential ₫50-150M regulatory fine.'
    },
    {
      id: '3',
      sensor: 'Dissolved Oxygen',
      priority: 'medium',
      issue: 'DO levels approaching minimum threshold during peak production',
      recommendation: 'Enhance aeration system performance',
      steps: [
        'Increase aeration blower speed to 85% capacity during 8AM-6PM shift',
        'Inspect diffuser grid for clogging - clean if airflow reduced >20%',
        'Activate backup aeration system during high-load periods',
        'Consider installing additional fine-bubble diffusers in zone 2'
      ],
      estimatedImpact: 'Maintain DO above 5.5 mg/L consistently. Improve biological treatment efficiency by 15-20%.'
    },
    {
      id: '4',
      sensor: 'Conductivity',
      priority: 'low',
      issue: 'Conductivity stable but trending upward - Proactive monitoring needed',
      recommendation: 'Optimize water recycling and salt management',
      steps: [
        'Increase RO system recovery rate from 78% to 82% to reduce salt accumulation',
        'Implement batch-wise salt segregation for high-salt dyeing processes',
        'Monitor and maintain TDS levels in recycling tank below 1200 mg/L',
        'Schedule bi-weekly membrane cleaning for RO system'
      ],
      estimatedImpact: 'Prevent conductivity from exceeding 3000 µS/cm threshold. Reduce freshwater consumption by 12%.'
    },
    {
      id: '5',
      sensor: 'Flow Rate',
      priority: 'medium',
      issue: 'Flow rate spikes causing downstream treatment inefficiencies',
      recommendation: 'Install flow equalization and automated control',
      steps: [
        'Implement equalization tank with 4-hour retention capacity',
        'Install automated flow control valve with PLC integration',
        'Set maximum discharge rate at 90 m³/h to prevent treatment overload',
        'Create production schedule buffer to avoid simultaneous batch discharges'
      ],
      estimatedImpact: 'Stabilize treatment performance. Reduce turbidity spikes by 40%. Extend equipment lifespan by 25%.'
    }
  ]
}
