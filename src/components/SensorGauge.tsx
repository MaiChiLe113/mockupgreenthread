import { RadialBarChart, RadialBar, PolarAngleAxis } from 'recharts'

interface SensorGaugeProps {
  value: number
  min: number
  max: number
  thresholdMin?: number
  thresholdMax?: number
  unit: string
  name: string
  nameVi: string
}

export default function SensorGauge({
  value,
  min,
  max,
  thresholdMin,
  thresholdMax,
  unit,
  name,
  nameVi
}: SensorGaugeProps) {
  // Calculate percentage for the gauge (0-100)
  const percentage = ((value - min) / (max - min)) * 100

  // Determine compliance status
  const isCompliant =
    (thresholdMin === undefined || value >= thresholdMin) &&
    (thresholdMax === undefined || value <= thresholdMax)

  // Calculate threshold zones as percentages
  const getThresholdPercentages = () => {
    if (thresholdMin !== undefined && thresholdMax === undefined) {
      // Only minimum threshold (e.g., DO >= 5)
      return {
        redStart: 0,
        redEnd: ((thresholdMin - min) / (max - min)) * 100,
        greenStart: ((thresholdMin - min) / (max - min)) * 100,
        greenEnd: 100
      }
    } else if (thresholdMax !== undefined && thresholdMin === undefined) {
      // Only maximum threshold (e.g., Turbidity <= 50)
      return {
        greenStart: 0,
        greenEnd: ((thresholdMax - min) / (max - min)) * 100,
        redStart: ((thresholdMax - min) / (max - min)) * 100,
        redEnd: 100
      }
    } else if (thresholdMin !== undefined && thresholdMax !== undefined) {
      // Both thresholds (e.g., pH 5.5-8.5)
      return {
        redStart: 0,
        redEnd: ((thresholdMin - min) / (max - min)) * 100,
        greenStart: ((thresholdMin - min) / (max - min)) * 100,
        greenEnd: ((thresholdMax - min) / (max - min)) * 100,
        redEnd2Start: ((thresholdMax - min) / (max - min)) * 100,
        redEnd2: 100
      }
    }
    return {}
  }

  const zones = getThresholdPercentages()

  const data = [
    {
      name: 'value',
      value: percentage,
      fill: isCompliant ? '#84cc16' : '#ef4444' // lime-500 or red-500
    }
  ]

  return (
    <div className="flex flex-col items-center">
      {/* Gauge Chart */}
      <div className="relative">
        <RadialBarChart
          width={200}
          height={140}
          cx={100}
          cy={110}
          innerRadius={60}
          outerRadius={90}
          barSize={20}
          data={data}
          startAngle={180}
          endAngle={0}
        >
          <PolarAngleAxis
            type="number"
            domain={[0, 100]}
            angleAxisId={0}
            tick={false}
          />
          <RadialBar
            background={{ fill: '#e5e7eb' }}
            dataKey="value"
            cornerRadius={10}
          />
        </RadialBarChart>

        {/* Center value display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-8">
          <div className="text-3xl font-bold">
            {value.toFixed(1)}
          </div>
          <div className="text-sm text-muted-foreground">{unit}</div>
        </div>
      </div>

      {/* Threshold labels */}
      <div className="w-full flex justify-between text-xs text-muted-foreground px-2 mt-2">
        <span>{min.toFixed(0)}</span>
        {thresholdMin && thresholdMax && (
          <span className="text-primary font-medium">
            {thresholdMin.toFixed(1)}-{thresholdMax.toFixed(1)}
          </span>
        )}
        {thresholdMin && !thresholdMax && (
          <span className="text-primary font-medium">≥{thresholdMin.toFixed(1)}</span>
        )}
        {!thresholdMin && thresholdMax && (
          <span className="text-primary font-medium">≤{thresholdMax.toFixed(1)}</span>
        )}
        <span>{max.toFixed(0)}</span>
      </div>

      {/* Sensor name */}
      <div className="mt-2 text-center">
        <div className="text-sm font-medium">{name}</div>
        <div className="text-xs text-muted-foreground">{nameVi}</div>
      </div>
    </div>
  )
}
