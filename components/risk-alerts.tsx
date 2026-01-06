"use client"

import { Card, CardContent } from "@/components/ui/card"
import { AlertCircle, AlertTriangle } from "lucide-react"
import { useDataStore } from "@/lib/data-store"
import { useMemo } from "react"

export default function RiskAlerts() {
  const { dams } = useDataStore()

  const alerts = useMemo(() => {
    const criticalDams = dams.filter((d) => d.status === "critical")
    const cautionDams = dams.filter((d) => d.status === "caution")

    const formatTimeAgo = (dateString: string) => {
      const date = new Date(dateString)
      const now = new Date()
      const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)
      
      if (diffInSeconds < 60) return `${diffInSeconds} seconds ago`
      if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`
      if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`
      return `${Math.floor(diffInSeconds / 86400)} days ago`
    }

    const alertsList = [
      ...criticalDams.map((dam) => ({
        id: dam.id,
        title: `Critical Water Level - ${dam.name}`,
        description: `Water level has dropped to ${((dam.waterlevel / dam.maxCapacity) * 100).toFixed(1)}% of maximum capacity. Immediate action required.`,
        severity: "critical" as const,
        district: dam.district,
        time: formatTimeAgo(dam.lastUpdated),
      })),
      // Show all dams in caution / alert zone, not just a subset
      ...cautionDams.map((dam) => ({
        id: dam.id,
        title: `Caution - ${dam.name} at ${((dam.waterlevel / dam.maxCapacity) * 100).toFixed(1)}%`,
        description: `Water level approaching normal range. Monitor closely.`,
        severity: "caution" as const,
        district: dam.district,
        time: formatTimeAgo(dam.lastUpdated),
      })),
    ]

    return alertsList.sort((a, b) => {
      if (a.severity === "critical" && b.severity !== "critical") return -1
      if (a.severity !== "critical" && b.severity === "critical") return 1
      return 0
    })
  }, [dams])

  if (alerts.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold text-primary mb-6">Urgent Alerts & Risk Details</h2>
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground">No alerts at this time. All dams are operating normally.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold text-primary mb-6">Urgent Alerts & Risk Details</h2>
      <div className="space-y-4">
        {alerts.map((alert) => (
          <Card
            key={alert.id}
            className={`border-l-4 ${
              alert.severity === "critical"
                ? "border-l-destructive bg-red-50 dark:bg-red-950/20"
                : "border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950/20"
            } shadow-md`}
          >
            <CardContent className="p-4">
              <div className="flex gap-4">
                {alert.severity === "critical" ? (
                  <AlertCircle className="w-6 h-6 text-destructive flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <h3 className="font-bold text-foreground">{alert.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{alert.description}</p>
                  <div className="flex gap-4 mt-3 text-xs text-muted-foreground">
                    <span className="font-medium">{alert.district}</span>
                    <span>{alert.time}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
