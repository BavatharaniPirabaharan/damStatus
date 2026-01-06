"use client"

import { useState } from "react"
import SuperAdminLayout from "@/components/super-admin/super-admin-layout"
import SuperAdminDashboard from "@/components/super-admin/super-admin-dashboard"
import ManageAdmins from "@/components/super-admin/manage-admins"
import ManageDistricts from "@/components/super-admin/manage-districts"
import ManageAllDams from "@/components/super-admin/manage-all-dams"
import EditAdminModal from "@/components/super-admin/edit-admin-modal"
import LoginForm from "@/components/auth/login-form"
import { useDataStore } from "@/lib/data-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield } from "lucide-react"

type SuperAdminView = "dashboard" | "admins" | "districts" | "dams"

interface Admin {
  id: string
  name: string
  email: string
  district: string
  createdAt: string
  status: "active" | "inactive"
}

export default function SuperAdminPage() {
  const [currentView, setCurrentView] = useState<SuperAdminView>("dashboard")
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null)
  const { isAuthenticated, isSuperAdmin } = useDataStore()

  if (!isAuthenticated || !isSuperAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Card className="shadow-xl">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <Shield className="w-12 h-12 text-primary" />
              </div>
              <CardTitle className="text-2xl font-bold text-primary">Super Admin Login</CardTitle>
              <p className="text-sm text-muted-foreground mt-2">Enter your credentials to access the control center</p>
            </CardHeader>
            <CardContent>
              <LoginForm role="super-admin" redirectPath="/super-admin" />
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <SuperAdminLayout currentView={currentView} setCurrentView={setCurrentView}>
      {currentView === "dashboard" && <SuperAdminDashboard />}
      {currentView === "admins" && <ManageAdmins onEditAdmin={setSelectedAdmin} />}
      {currentView === "districts" && <ManageDistricts />}
      {currentView === "dams" && <ManageAllDams />}

      {selectedAdmin && <EditAdminModal admin={selectedAdmin} onClose={() => setSelectedAdmin(null)} />}
    </SuperAdminLayout>
  )
}
