"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import DamDetailsModal from "@/components/dam-details-modal"
import { Gauge, AlertCircle } from "lucide-react"
import { useDataStore, type Dam } from "@/lib/data-store"

interface DistrictViewProps {
  district: string
}

export default function DistrictView({ district }: DistrictViewProps) {
  const [selectedDam, setSelectedDam] = useState<Dam | null>(null)
  const { getDamsByDistrict } = useDataStore()
  const dams = getDamsByDistrict(district)

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)
    
    if (diffInSeconds < 60) return `${diffInSeconds} seconds ago`
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`
    return `${Math.floor(diffInSeconds / 86400)} days ago`
  }

  const getStatusColor = (status: "good" | "caution" | "critical") => {
    switch (status) {
      case "good":
        return "border-l-green-500"
      case "caution":
        return "border-l-yellow-500"
      case "critical":
        return "border-l-destructive"
    }
  }

  const getStatusBgColor = (status: "good" | "caution" | "critical") => {
    switch (status) {
      case "good":
        return "bg-green-50 dark:bg-green-950/20"
      case "caution":
        return "bg-yellow-50 dark:bg-yellow-950/20"
      case "critical":
        return "bg-red-50 dark:bg-red-950/20"
    }
  }

  const getStatusIcon = (status: "good" | "caution" | "critical") => {
    return status === "critical" ? (
      <AlertCircle className="w-5 h-5 text-destructive" />
    ) : status === "caution" ? (
      <AlertCircle className="w-5 h-5 text-yellow-600" />
    ) : (
      <Gauge className="w-5 h-5 text-green-600" />
    )
  }

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-primary mb-2">{district} District</h1>
          <p className="text-muted-foreground">Monitor water resources and dam status in {district} district</p>
        </div>

        {dams.length === 0 ? (
          <Card className="text-center py-12">
            <p className="text-muted-foreground">No dams found for {district} district</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dams.map((dam) => (
              <Card
                key={dam.id}
                className={`border-l-4 ${getStatusColor(dam.status)} ${getStatusBgColor(dam.status)} cursor-pointer hover:shadow-lg transition-shadow`}
                onClick={() => setSelectedDam(dam)}
              >
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg text-foreground">{dam.name}</CardTitle>
                      <p className="text-xs text-muted-foreground mt-1">Updated {formatTimeAgo(dam.lastUpdated)}</p>
                    </div>
                    {getStatusIcon(dam.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Water Level */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-foreground">Water Level</span>
                      <span className="text-sm font-bold text-primary">{dam.waterlevel}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2.5">
                      <div
                        className={`h-2.5 rounded-full ${
                          dam.waterlevel >= 75
                            ? "bg-green-500"
                            : dam.waterlevel >= 50
                              ? "bg-yellow-500"
                              : "bg-destructive"
                        }`}
                        style={{ width: `${dam.waterlevel}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Max Capacity</p>
                      <p className="font-semibold text-foreground">{dam.maxCapacity} MCM</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Gate Threshold</p>
                      <p className="font-semibold text-foreground">{dam.gateOpenThreshold}%</p>
                    </div>
                  </div>

                  {dam.image && (
                    <div className="mt-4">
                      <img
                        src={dam.image}
                        alt={dam.name}
                        className="w-full h-32 object-cover rounded-lg border"
                      />
                    </div>
                  )}

                  {dam.description && (
                    <div className="mt-4 pt-4 border-t border-border">
                      <p className="text-xs text-muted-foreground mb-1">Description</p>
                      <p className="text-sm text-foreground line-clamp-2">{dam.description}</p>
                    </div>
                  )}

                  <Button onClick={() => setSelectedDam(dam)} className="w-full mt-4" variant="default">
                    View Details
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {selectedDam && <DamDetailsModal dam={selectedDam} onClose={() => setSelectedDam(null)} />}
    </>
  )
}
