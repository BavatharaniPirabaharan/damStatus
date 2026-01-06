"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Edit2, AlertCircle, Trash2 } from "lucide-react"
import { useDataStore, type Dam } from "@/lib/data-store"
import AddDamModal from "@/components/admin/add-dam-modal"

interface ManageDamsProps {
  district: string
  onEditDam: (dam: Dam) => void
}

export default function ManageDams({ district, onEditDam }: ManageDamsProps) {
  const { getDamsByDistrict, deleteDam } = useDataStore()
  const [showAddModal, setShowAddModal] = useState(false)
  const dams = getDamsByDistrict(district)

  const handleDelete = (dam: Dam) => {
    if (confirm(`Are you sure you want to delete "${dam.name}"? This action cannot be undone.`)) {
      deleteDam(dam.id)
    }
  }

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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Manage Dams</h2>
          <p className="text-muted-foreground text-sm mt-1">{district} District</p>
        </div>
        <Button className="gap-2" onClick={() => setShowAddModal(true)}>
          <Plus className="w-4 h-4" />
          Add New Dam
        </Button>
      </div>

      {/* Dams Table */}
      <Card className="shadow-md border-0 overflow-hidden">
        <CardHeader className="bg-muted border-b">
          <CardTitle className="text-base">Dams in {district}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-background">
                  <th className="text-left px-6 py-4 font-semibold text-sm text-foreground">Dam Name</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm text-foreground">Water Level</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm text-foreground">Capacity</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm text-foreground">Gate Threshold</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm text-foreground">Status</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm text-foreground">Updated</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {dams.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-muted-foreground">
                      No dams found. Click "Add New Dam" to add your first dam.
                    </td>
                  </tr>
                ) : (
                  dams.map((dam) => (
                    <tr key={dam.id} className="border-b hover:bg-muted/50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-foreground">{dam.name}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-32 bg-muted rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                dam.waterlevel >= 75
                                  ? "bg-green-500"
                                  : dam.waterlevel >= 50
                                    ? "bg-yellow-500"
                                    : "bg-destructive"
                              }`}
                              style={{ width: `${dam.waterlevel}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-semibold text-foreground">{dam.waterlevel}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-foreground">{dam.maxCapacity} MCM</td>
                      <td className="px-6 py-4 text-sm text-foreground">{dam.gateOpenThreshold}%</td>
                      <td className="px-6 py-4">
                        <div className={`flex items-center gap-2 font-semibold text-sm ${getStatusColor(dam.status)}`}>
                          {dam.status === "critical" && <AlertCircle className="w-4 h-4" />}
                          {dam.status.toUpperCase()}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{formatTimeAgo(dam.lastUpdated)}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => onEditDam(dam)} className="gap-2">
                            <Edit2 className="w-4 h-4" />
                            Edit
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(dam)}
                            className="gap-2"
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {showAddModal && <AddDamModal district={district} onClose={() => setShowAddModal(false)} />}
    </div>
  )
}
