"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Edit2, Trash2 } from "lucide-react"
import { useDataStore } from "@/lib/data-store"
import { useMemo } from "react"
import AddDistrictModal from "@/components/super-admin/add-district-modal"

export default function ManageDistricts() {
  const { districts, admins, dams, deleteDistrict } = useDataStore()
  const [showAddModal, setShowAddModal] = useState(false)

  const districtsWithInfo = useMemo(() => {
    return districts.map((district) => {
      const admin = admins.find((a) => a.district === district.name && a.email !== "admin@gmail.com")
      const damCount = dams.filter((d) => d.district === district.name).length
      return {
        ...district,
        adminName: admin?.name || "No admin assigned",
        damCount,
        status: admin?.status === "active" ? "Active" : "Inactive",
      }
    })
  }, [districts, admins, dams])

  const handleDelete = (id: string) => {
    const districtName = districts.find((d) => d.id === id)?.name
    const damCount = districtName ? dams.filter((d) => d.district === districtName).length : 0
    
    if (damCount > 0) {
      alert(`Cannot delete district. There are ${damCount} dam(s) associated with this district. Please remove or reassign the dams first.`)
      return
    }
    
    if (confirm("Are you sure you want to delete this district?")) {
      deleteDistrict(id)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Manage Districts</h2>
          <p className="text-muted-foreground text-sm mt-1">Northern Province Districts</p>
        </div>
        <Button className="gap-2" onClick={() => setShowAddModal(true)}>
          <Plus className="w-4 h-4" />
          Add New District
        </Button>
      </div>

      {/* Districts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {districtsWithInfo.map((district) => (
          <Card key={district.id} className="shadow-md border-0 hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="text-lg text-primary">{district.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Assigned Admin</p>
                <p className="text-sm font-semibold text-foreground">{district.adminName}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-1">Dams</p>
                <p className="text-2xl font-bold text-primary">{district.damCount}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-1">Status</p>
                <p className="text-sm font-semibold text-foreground">{district.status}</p>
              </div>

              <div className="border-t pt-4 flex gap-2">
                <Button variant="outline" size="sm" className="flex-1 gap-2 bg-transparent">
                  <Edit2 className="w-4 h-4" />
                  Edit
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  className="gap-2"
                  onClick={() => handleDelete(district.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {districtsWithInfo.length === 0 && (
          <div className="col-span-full text-center py-12">
            <p className="text-muted-foreground">No districts found. Add your first district to get started.</p>
          </div>
        )}
      </div>

      {showAddModal && <AddDistrictModal onClose={() => setShowAddModal(false)} />}
    </div>
  )
}
