import { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { History as HistoryIcon, Download, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { generateHistoricalData } from '../utils/mockData'

export default function History() {
  const [selectedPeriod, setSelectedPeriod] = useState(7)
  const [selectedSensors, setSelectedSensors] = useState(['ph', 'dissolvedOxygen'])

  const periods = [
    { value: 7, label: '7 Days' },
    { value: 30, label: '30 Days' },
    { value: 90, label: '90 Days' }
  ]

  const sensors = [
    { id: 'ph', label: 'pH Level', color: '#8b5cf6', unit: '' },
    { id: 'dissolvedOxygen', label: 'Dissolved Oxygen', color: '#3b82f6', unit: 'mg/L' },
    { id: 'turbidity', label: 'Turbidity', color: '#10b981', unit: 'NTU' },
    { id: 'conductivity', label: 'Conductivity', color: '#f59e0b', unit: 'µS/cm' },
    { id: 'flowRate', label: 'Flow Rate', color: '#ef4444', unit: 'm³/h' }
  ]

  const historicalData = useMemo(() => generateHistoricalData(selectedPeriod), [selectedPeriod])

  const toggleSensor = (sensorId: string) => {
    setSelectedSensors(prev =>
      prev.includes(sensorId)
        ? prev.filter(id => id !== sensorId)
        : [...prev, sensorId]
    )
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-GB', { month: 'short', day: 'numeric' })
  }

  const calculateStats = (sensorId: string) => {
    const values = historicalData.map(d => d[sensorId as keyof typeof d] as number)
    const min = Math.min(...values)
    const max = Math.max(...values)
    const avg = values.reduce((a, b) => a + b, 0) / values.length

    // Calculate trend (last 20% vs first 20%)
    const recentAvg = values.slice(-Math.floor(values.length * 0.2)).reduce((a, b) => a + b, 0) / Math.floor(values.length * 0.2)
    const oldAvg = values.slice(0, Math.floor(values.length * 0.2)).reduce((a, b) => a + b, 0) / Math.floor(values.length * 0.2)
    const trendPercent = ((recentAvg - oldAvg) / oldAvg * 100)

    let trend: 'improving' | 'stable' | 'degrading'
    if (Math.abs(trendPercent) < 5) trend = 'stable'
    else if (sensorId === 'ph') {
      // For pH, closer to 7 is better
      trend = Math.abs(recentAvg - 7) < Math.abs(oldAvg - 7) ? 'improving' : 'degrading'
    } else if (sensorId === 'dissolvedOxygen') {
      // For DO, higher is better
      trend = trendPercent > 0 ? 'improving' : 'degrading'
    } else {
      // For turbidity, conductivity, flow rate - lower is better
      trend = trendPercent < 0 ? 'improving' : 'degrading'
    }

    return { min, max, avg, trend, trendPercent }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return <TrendingUp className="h-4 w-4 text-primary" />
      case 'degrading': return <TrendingDown className="h-4 w-4 text-destructive" />
      default: return <Minus className="h-4 w-4 text-muted-foreground" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <HistoryIcon className="h-8 w-8 text-primary" />
          Historical Data
        </h1>
        <p className="text-muted-foreground">
          Trend analysis and historical performance tracking
        </p>
      </div>

      {/* Period Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Time Period</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-2">
          {periods.map(period => (
            <Button
              key={period.value}
              variant={selectedPeriod === period.value ? 'default' : 'outline'}
              onClick={() => setSelectedPeriod(period.value)}
            >
              {period.label}
            </Button>
          ))}
        </CardContent>
      </Card>

      {/* Sensor Selection */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Select Sensors to Display</CardTitle>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export Data
            </Button>
          </div>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {sensors.map(sensor => (
            <Button
              key={sensor.id}
              variant={selectedSensors.includes(sensor.id) ? 'default' : 'outline'}
              size="sm"
              onClick={() => toggleSensor(sensor.id)}
            >
              <div
                className="w-3 h-3 rounded-full mr-2"
                style={{ backgroundColor: sensor.color }}
              />
              {sensor.label}
            </Button>
          ))}
        </CardContent>
      </Card>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Trend Analysis</CardTitle>
          <CardDescription>Historical data for the last {selectedPeriod} days</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={historicalData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="timestamp"
                tickFormatter={(date) => formatDate(new Date(date))}
              />
              <YAxis />
              <Tooltip
                labelFormatter={(date) => new Date(date).toLocaleString()}
                formatter={(value: number) => value.toFixed(2)}
              />
              <Legend />
              {selectedSensors.map(sensorId => {
                const sensor = sensors.find(s => s.id === sensorId)
                return sensor ? (
                  <Line
                    key={sensorId}
                    type="monotone"
                    dataKey={sensorId}
                    stroke={sensor.color}
                    name={sensor.label}
                    dot={false}
                    strokeWidth={2}
                  />
                ) : null
              })}
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Statistical Summary */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Statistical Summary</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sensors.filter(s => selectedSensors.includes(s.id)).map(sensor => {
            const stats = calculateStats(sensor.id)
            return (
              <Card key={sensor.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{sensor.label}</CardTitle>
                    <Badge variant={
                      stats.trend === 'improving' ? 'default' :
                      stats.trend === 'degrading' ? 'destructive' :
                      'secondary'
                    }>
                      {getTrendIcon(stats.trend)}
                      {stats.trend}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <div>
                      <div className="text-muted-foreground">Min</div>
                      <div className="font-semibold">{stats.min.toFixed(2)}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Avg</div>
                      <div className="font-semibold">{stats.avg.toFixed(2)}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Max</div>
                      <div className="font-semibold">{stats.max.toFixed(2)}</div>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Trend: {stats.trendPercent > 0 ? '+' : ''}{stats.trendPercent.toFixed(1)}% over period
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
