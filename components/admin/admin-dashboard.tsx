"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, TrendingDown, TrendingUp, Droplet } from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { useDataStore } from "@/lib/data-store"
import { useMemo } from "react"

interface AdminDashboardProps {
  district: string
}

export default function AdminDashboard({ district }: AdminDashboardProps) {
  const { getDamsByDistrict } = useDataStore()
  const dams = getDamsByDistrict(district)

  const avgWaterLevel = useMemo(() => {
    if (dams.length === 0) return 0
    const total = dams.reduce((sum, dam) => sum + (dam.waterlevel / dam.maxCapacity) * 100, 0)
    return Math.round(total / dams.length)
  }, [dams])

  const alertsCount = useMemo(() => {
    return dams.filter((d) => d.status === "caution" || d.status === "critical").length
  }, [dams])

  const chartData = useMemo(() => {
    // Generate last 7 days data (simplified - in real app would use historical data)
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date()
      date.setDate(date.getDate() - (6 - i))
      return {
        day: date.toLocaleDateString("en-US", { weekday: "short" }),
        level: avgWaterLevel + Math.floor(Math.random() * 5) - 2,
      }
    })
  }, [avgWaterLevel])

  const adminDamsData = useMemo(() => {
    return dams.map((dam) => ({
      name: dam.name,
      capacity: (dam.waterlevel / dam.maxCapacity) * 100,
      trend: dam.waterlevel >= 70 ? "up" : "down",
      change: "0%",
    }))
  }, [dams])
  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Droplet className="w-4 h-4" />
              Total Dams
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{dams.length}</div>
            <p className="text-xs text-muted-foreground mt-1">In {district}</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Avg Water Level
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{avgWaterLevel}%</div>
            <p className="text-xs text-muted-foreground mt-1">Across all dams</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600">{alertsCount}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {dams.filter((d) => d.status === "critical").length > 0 ? "Critical level" : "Caution level"}
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingDown className="w-4 h-4" />
              Updates Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">
              {dams.filter((d) => {
                const lastUpdate = new Date(d.lastUpdated)
                const today = new Date()
                return lastUpdate.toDateString() === today.toDateString()
              }).length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Status updates</p>
          </CardContent>
        </Card>
      </div>

      {/* Dam Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="shadow-md border-0">
            <CardHeader>
              <CardTitle>Water Level Trend (Last 7 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--color-card)",
                      border: `1px solid var(--color-border)`,
                    }}
                  />
                  <Bar dataKey="level" fill="var(--color-primary)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="shadow-md border-0">
            <CardHeader>
              <CardTitle className="text-base">Dams Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {adminDamsData.map((dam, idx) => (
                <div key={idx} className="border-b pb-3 last:border-b-0">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-foreground">{dam.name}</p>
                    <span className="text-sm font-bold text-primary">{dam.capacity}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-muted rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          dam.capacity >= 75 ? "bg-green-500" : dam.capacity >= 50 ? "bg-yellow-500" : "bg-destructive"
                        }`}
                        style={{ width: `${dam.capacity}%` }}
                      ></div>
                    </div>
                    {dam.trend === "down" ? (
                      <TrendingDown className="w-4 h-4 text-destructive" />
                    ) : (
                      <TrendingUp className="w-4 h-4 text-green-500" />
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
