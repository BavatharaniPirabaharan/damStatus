"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, MapPin, Droplets, AlertCircle } from "lucide-react"
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts"
import { useDataStore } from "@/lib/data-store"
import { useMemo } from "react"

export default function SuperAdminDashboard() {
  const { admins, districts, dams } = useDataStore()
  const COLORS = ["#16a34a", "#eab308", "#dc2626"]

  // Filter out super admin
  const regularAdmins = admins.filter((admin) => admin.email !== "admin@gmail.com")

  const statusData = useMemo(() => {
    const good = dams.filter((d) => d.status === "good").length
    const caution = dams.filter((d) => d.status === "caution").length
    const critical = dams.filter((d) => d.status === "critical").length
    return [
      { name: "Good", value: good },
      { name: "Caution", value: caution },
      { name: "Critical", value: critical },
    ]
  }, [dams])

  const damByDistrict = useMemo(() => {
    const districtMap = new Map<string, { count: number; totalLevel: number; totalMax: number }>()
    
    dams.forEach((dam) => {
      const existing = districtMap.get(dam.district) || { count: 0, totalLevel: 0, totalMax: 0 }
      districtMap.set(dam.district, {
        count: existing.count + 1,
        totalLevel: existing.totalLevel + dam.waterlevel,
        totalMax: existing.totalMax + dam.maxCapacity,
      })
    })

    return Array.from(districtMap.entries()).map(([district, data]) => ({
      district,
      dams: data.count,
      level: data.totalMax > 0 ? Math.round((data.totalLevel / data.totalMax) * 100) : 0,
    }))
  }, [dams])

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Users className="w-4 h-4" />
              Active Admins
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{regularAdmins.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Managing all districts</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Districts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{districts.length}</div>
            <p className="text-xs text-muted-foreground mt-1">All districts</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Droplets className="w-4 h-4" />
              Total Dams
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{dams.length}</div>
            <p className="text-xs text-muted-foreground mt-1">All districts</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Critical Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">
              {dams.filter((d) => d.status === "critical").length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Requires attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      {dams.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Status Distribution */}
          <Card className="shadow-md border-0">
            <CardHeader>
              <CardTitle>Dam Status Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              {statusData.some((d) => d.value > 0) ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {statusData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  No data available
                </div>
              )}
            </CardContent>
          </Card>

          {/* Dams by District */}
          <Card className="shadow-md border-0">
            <CardHeader>
              <CardTitle>Average Water Level by District</CardTitle>
            </CardHeader>
            <CardContent>
              {damByDistrict.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={damByDistrict}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="district" angle={-45} textAnchor="end" height={80} tick={{ fontSize: 12 }} />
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
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  No data available
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Quick Stats */}
      <Card className="shadow-md border-0">
        <CardHeader>
          <CardTitle>Dams by District Summary</CardTitle>
        </CardHeader>
        <CardContent>
          {damByDistrict.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {damByDistrict.map((item, idx) => (
                <div key={idx} className="bg-muted rounded-lg p-4 border border-border">
                  <p className="font-semibold text-foreground text-sm">{item.district}</p>
                  <p className="text-2xl font-bold text-primary mt-2">{item.dams}</p>
                  <p className="text-xs text-muted-foreground mt-1">Avg Level: {item.level}%</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No dams data available
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
