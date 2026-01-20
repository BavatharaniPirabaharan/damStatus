"use client"

import type React from "react"
import { useRouter } from "next/navigation"
import { LogOut, Shield, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useDataStore } from "@/lib/data-store"
import { useState } from "react"
import ChangePasswordModal from "@/components/admin/change-password-modal"

interface SuperAdminLayoutProps {
  currentView: string
  setCurrentView: (view: "dashboard" | "admins" | "districts" | "dams") => void
  children: React.ReactNode
}

export default function SuperAdminLayout({ currentView, setCurrentView, children }: SuperAdminLayoutProps) {
  const { logout } = useDataStore()
  const router = useRouter()
  const { currentUser } = useDataStore()
  const [showSettings, setShowSettings] = useState(false)

  const handleLogout = () => {
    logout()
    router.push("/super-admin")
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg border-b border-primary/20">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8" />
              <div>
                <h1 className="text-2xl font-bold">Super Admin Control Center</h1>
                <p className="text-sm text-primary-foreground/80">Manage all districts and admins</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right text-sm">
                <p className="font-semibold">Super Administrator</p>
                <p className="text-primary-foreground/80">Full Access</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setShowSettings(true)} className="gap-2 bg-transparent">
                <Settings className="w-4 h-4" />
                Settings
              </Button>
              <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2 bg-transparent">
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-2 py-4 overflow-x-auto">
            <Button
              variant={currentView === "dashboard" ? "default" : "outline"}
              onClick={() => setCurrentView("dashboard")}
              className="whitespace-nowrap"
            >
              Dashboard
            </Button>
            <Button
              variant={currentView === "admins" ? "default" : "outline"}
              onClick={() => setCurrentView("admins")}
              className="whitespace-nowrap"
            >
              Manage Admins
            </Button>
            <Button
              variant={currentView === "districts" ? "default" : "outline"}
              onClick={() => setCurrentView("districts")}
              className="whitespace-nowrap"
            >
              Manage Districts
            </Button>
            <Button
              variant={currentView === "dams" ? "default" : "outline"}
              onClick={() => setCurrentView("dams")}
              className="whitespace-nowrap"
            >
              All Dams
            </Button>
            <a href="/" className="ml-auto text-sm text-primary hover:underline font-semibold self-center">
              Back to Public Site
            </a>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">{children}</main>

      {showSettings && currentUser && currentUser.role === "super-admin" && (
        <ChangePasswordModal
          adminId={currentUser.id}
          currentEmail={currentUser.email}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  )
}
