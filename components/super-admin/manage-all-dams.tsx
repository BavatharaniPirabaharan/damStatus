"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, Edit2, Trash2 } from "lucide-react"
import { useDataStore, type Dam } from "@/lib/data-store"
import { Button } from "@/components/ui/button"
import EditDamModal from "@/components/admin/edit-dam-modal"

export default function ManageAllDams() {
  const { dams, deleteDam } = useDataStore()
  const [selectedDam, setSelectedDam] = useState<Dam | null>(null)

  const getStatusColor = (status: "good" | "caution" | "critical") => {
    switch (status) {
      case "good":
        return "text-green-600"
      case "caution":
        return "text-yellow-600"
      case "critical":
        return "text-destructive"
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-foreground">All Dams</h2>
        <p className="text-muted-foreground text-sm mt-1">Monitor water status across all districts</p>
      </div>

      {/* Dams Table */}
      <Card className="shadow-md border-0 overflow-hidden">
        <CardHeader className="bg-muted border-b">
          <CardTitle className="text-base">System-Wide Dam Monitoring</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-background">
                  <th className="text-left px-6 py-4 font-semibold text-sm text-foreground">Dam Name</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm text-foreground">District</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm text-foreground">Water Level</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm text-foreground">Max Capacity</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm text-foreground">Status</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {dams.map((dam) => {
                  const percentage = (dam.waterlevel / dam.maxCapacity) * 100
                  return (
                    <tr key={dam.id} className="border-b hover:bg-muted/50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-foreground">{dam.name}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{dam.district}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-muted rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                percentage >= 75 ? "bg-green-500" : percentage >= 50 ? "bg-yellow-500" : "bg-destructive"
                              }`}
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-bold text-foreground">{percentage.toFixed(1)}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-foreground">{dam.maxCapacity} MCM</td>
                      <td className="px-6 py-4">
                        <div className={`flex items-center gap-2 font-semibold text-sm ${getStatusColor(dam.status)}`}>
                          {dam.status === "critical" && <AlertCircle className="w-4 h-4" />}
                          {dam.status.toUpperCase()}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" className="gap-2" onClick={() => setSelectedDam(dam)}>
                            <Edit2 className="w-4 h-4" />
                            Edit
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            className="gap-2"
                            onClick={() => {
                              if (confirm(`Delete \"${dam.name}\"? This cannot be undone.`)) deleteDam(dam.id)
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {dams.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                      No dams found. Admins can add dams from their dashboard.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {selectedDam && <EditDamModal dam={selectedDam} onClose={() => setSelectedDam(null)} />}
    </div>
  )
}
