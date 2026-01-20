"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import { type Dam } from "@/lib/data-store"

interface DamDetailsModalProps {
  dam: Dam
  onClose: () => void
}

export default function DamDetailsModal({ dam, onClose }: DamDetailsModalProps) {
  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

    if (diffInSeconds < 60) return `${diffInSeconds} seconds ago`
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`
    return `${Math.floor(diffInSeconds / 86400)} days ago`
  }

  const getStatusLabel = () => {
    switch (dam.status) {
      case "critical":
        return "Critical - Alert Zone"
      case "caution":
        return "Caution"
      default:
        return "Normal"
    }
  }

  const getStatusClass = () => {
    switch (dam.status) {
      case "critical":
        return "text-destructive bg-red-50 dark:bg-red-950/20 border-red-500"
      case "caution":
        return "text-yellow-700 bg-yellow-50 dark:bg-yellow-950/20 border-yellow-500"
      default:
        return "text-green-700 bg-green-50 dark:bg-green-950/20 border-green-500"
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between pb-4 border-b">
          <div>
            <CardTitle className="text-2xl">{dam.name}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Last updated {formatTimeAgo(dam.lastUpdated)} &middot; {dam.district} District
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Close modal"
          >
            <X className="w-6 h-6" />
          </button>
        </CardHeader>

        <CardContent className="pt-6 space-y-6">
          {/* 1. Current Status */}
          <Card className="bg-card border">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Current Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Current Water Level</p>
                  <p className="text-lg font-semibold text-foreground">
                    {dam.currentLevelFt != null ? `${dam.currentLevelFt} ft` : "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Current Capacity</p>
                  <p className="text-lg font-semibold text-foreground">{dam.waterlevel}%</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Gate Openings</p>
                  <p className="text-lg font-semibold text-foreground">
                    {dam.gateOpenings != null ? `${dam.gateOpenings} gate(s)` : "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Discharge Rate</p>
                  <p className="text-lg font-semibold text-foreground">
                    {dam.dischargeRateMcmPerHour != null
                      ? `${dam.dischargeRateMcmPerHour} MCM/hr`
                      : "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Inflow</p>
                  <p className="text-lg font-semibold text-foreground">
                    {dam.inflowMcmPerHour != null ? `${dam.inflowMcmPerHour} MCM/hr` : "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Outflow</p>
                  <p className="text-lg font-semibold text-foreground">
                    {dam.outflowMcmPerHour != null ? `${dam.outflowMcmPerHour} MCM/hr` : "Not specified"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 2. Tank Data */}
          <Card className="bg-card border">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Tank Data</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">FSL (Full Supply Level)</p>
                  <p className="text-lg font-semibold text-foreground">
                    {dam.fslFt != null ? `${dam.fslFt} ft` : "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">HFL (High Flood Level)</p>
                  <p className="text-lg font-semibold text-foreground">
                    {dam.hflFt != null ? `${dam.hflFt} ft` : "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">BTL (Bed Level)</p>
                  <p className="text-lg font-semibold text-foreground">
                    {dam.btlFt != null ? `${dam.btlFt} ft` : "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Capacity at FSL</p>
                  <p className="text-lg font-semibold text-foreground">
                    {dam.capacityAtFslMcm != null ? `${dam.capacityAtFslMcm} MCM` : "Not specified"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 3. Alert Option (read-only indicator) */}
          <Card className={`border ${getStatusClass()}`}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Alert Status</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-bold">{getStatusLabel()}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {dam.isAtRisk || dam.status === "critical"
                  ? "This dam is in the alert zone and will be highlighted on the home page."
                  : "This dam is currently outside the alert zone."}
              </p>
            </CardContent>
          </Card>

          {/* Gates */}
          <Card className="bg-card border">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Gates</CardTitle>
            </CardHeader>
            <CardContent>
              {dam.gates && dam.gates.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {dam.gates.map((g, idx) => (
                    <div key={`${g.gateNumber}-${idx}`} className="px-3 py-1 rounded-full border text-sm">
                      Gate #{g.gateNumber}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No gates defined</p>
              )}
            </CardContent>
          </Card>

          {/* Optional image & description */}
          {dam.image && (
            <div>
              <h3 className="font-semibold mb-2">Dam Image</h3>
              <img src={dam.image} alt={dam.name} className="w-full h-64 object-cover rounded-lg border" />
            </div>
          )}

          {dam.description && (
            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{dam.description}</p>
            </div>
          )}

          <div className="flex gap-3 pt-4 border-t">
            <Button onClick={onClose} variant="default" className="flex-1">
              Close
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
