"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import AdminLayout from "@/components/admin/admin-layout"
import AdminDashboard from "@/components/admin/admin-dashboard"
import ManageDams from "@/components/admin/manage-dams"
import EditDamModal from "@/components/admin/edit-dam-modal"
import LoginForm from "@/components/auth/login-form"
import { useDataStore } from "@/lib/data-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { User } from "lucide-react"

type AdminView = "dashboard" | "dams"

interface Dam {
  id: string
  name: string
  waterlevel: number
  maxCapacity: number
  gateOpenThreshold: number
  lastUpdated: string
  status: "good" | "caution" | "critical"
}

export default function AdminPage() {
  const [currentView, setCurrentView] = useState<AdminView>("dashboard")
  const [selectedDam, setSelectedDam] = useState<Dam | null>(null)
  const { isAuthenticated, isSuperAdmin, currentUser } = useDataStore()
  const router = useRouter()

  // Redirect super admin away from admin area
  if (isAuthenticated && isSuperAdmin) {
    router.push("/super-admin")
    return null
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Card className="shadow-xl">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <User className="w-12 h-12 text-primary" />
              </div>
              <CardTitle className="text-2xl font-bold text-primary">Admin Login</CardTitle>
              <p className="text-sm text-muted-foreground mt-2">Enter your district admin credentials</p>
            </CardHeader>
            <CardContent>
              <LoginForm role="admin" redirectPath="/admin" />
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const adminDistrict = currentUser && "district" in currentUser ? currentUser.district : ""

  if (!adminDistrict) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="pt-6">
            <p className="text-destructive">No district assigned to your account. Please contact super admin.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <AdminLayout adminDistrict={adminDistrict} currentView={currentView} setCurrentView={setCurrentView}>
      {currentView === "dashboard" ? (
        <AdminDashboard district={adminDistrict} />
      ) : (
        <ManageDams district={adminDistrict} onEditDam={setSelectedDam} />
      )}

      {selectedDam && <EditDamModal dam={selectedDam} onClose={() => setSelectedDam(null)} />}
    </AdminLayout>
  )
}
