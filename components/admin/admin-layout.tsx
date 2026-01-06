"use client"

import type React from "react"
import { useRouter } from "next/navigation"
import { LogOut, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useDataStore } from "@/lib/data-store"
import { useState } from "react"
import ChangePasswordModal from "@/components/admin/change-password-modal"

interface AdminLayoutProps {
  adminDistrict: string
  currentView: string
  setCurrentView: (view: "dashboard" | "dams") => void
  children: React.ReactNode
}

export default function AdminLayout({ adminDistrict, currentView, setCurrentView, children }: AdminLayoutProps) {
  const { logout, currentUser } = useDataStore()
  const router = useRouter()
  const [showPasswordModal, setShowPasswordModal] = useState(false)

  const handleLogout = () => {
    logout()
    router.push("/admin")
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Admin Dashboard</h1>
              <p className="text-sm text-primary-foreground/80">{adminDistrict} District</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right text-sm">
                <p className="font-semibold">
                  {currentUser && "email" in currentUser ? currentUser.email : "Admin User"}
                </p>
                <p className="text-primary-foreground/80">{adminDistrict} Admin</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPasswordModal(true)}
                className="gap-2 bg-transparent"
              >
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
      <nav className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-2 py-4">
            <Button
              variant={currentView === "dashboard" ? "default" : "outline"}
              onClick={() => setCurrentView("dashboard")}
            >
              Dashboard
            </Button>
            <Button variant={currentView === "dams" ? "default" : "outline"} onClick={() => setCurrentView("dams")}>
              Manage Dams
            </Button>
            <a href="/" className="ml-auto text-sm text-primary hover:underline font-semibold self-center">
              Back to Public Site
            </a>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">{children}</main>

      {showPasswordModal && currentUser && "email" in currentUser && (
        <ChangePasswordModal
          adminId={currentUser.id}
          currentEmail={currentUser.email}
          onClose={() => setShowPasswordModal(false)}
        />
      )}
    </div>
  )
}
