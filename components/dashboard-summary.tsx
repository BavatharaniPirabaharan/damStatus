"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts"
import { useDataStore } from "@/lib/data-store"
import { useMemo } from "react"

export default function DashboardSummary() {
  const { dams } = useDataStore()

  const summaryStats = useMemo(() => {
    const total = dams.length
    const good = dams.filter((d) => d.status === "good").length
    const caution = dams.filter((d) => d.status === "caution").length
    const critical = dams.filter((d) => d.status === "critical").length

    return [
      { label: "Total Dams", value: total.toString(), color: "bg-primary" },
      { label: "Normal Capacity", value: good.toString(), color: "bg-green-500" },
      { label: "Caution Level", value: caution.toString(), color: "bg-yellow-500" },
      { label: "Critical Level", value: critical.toString(), color: "bg-destructive" },
    ]
  }, [dams])

  const chartData = useMemo(() => {
    return dams.map((dam) => ({
      name: dam.name,
      district: dam.district,
      capacity: (dam.waterlevel / dam.maxCapacity) * 100,
      status: dam.status,
    }))
  }, [dams])

  const getStatusColor = (status: "good" | "caution" | "critical") => {
    if (status === "good") return "#16a34a"
    if (status === "caution") return "#eab308"
    return "#dc2626"
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {summaryStats.map((stat) => (
          <Card key={stat.label} className="border-0 shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stat.value}</div>
              <div className={`h-1 w-full ${stat.color} rounded-full mt-2`}></div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <Card className="shadow-md border-0">
          <CardHeader>
            <CardTitle className="text-primary">Water Level Capacity Across All Dams</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} tick={{ fontSize: 12 }} />
                <YAxis label={{ value: "Capacity %", angle: -90, position: "insideLeft" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--color-card)",
                    border: `1px solid var(--color-border)`,
                    borderRadius: "0.5rem",
                  }}
                />
                <Bar dataKey="capacity" fill="#3b82f6" radius={[8, 8, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getStatusColor(entry.status)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
