"use client"

import { useState } from "react"
import Header from "@/components/header"
import Navigation from "@/components/navigation"
import DashboardSummary from "@/components/dashboard-summary"
import RiskAlerts from "@/components/risk-alerts"
import DistrictView from "@/components/district-view"
import Footer from "@/components/footer"

export default function Home() {
  const [currentDistrict, setCurrentDistrict] = useState<string | null>(null)

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <Navigation currentDistrict={currentDistrict} setCurrentDistrict={setCurrentDistrict} />

      <main className="flex-1">
        {!currentDistrict ? (
          <div className="space-y-8">
            <DashboardSummary />
            <RiskAlerts />
          </div>
        ) : (
          <DistrictView district={currentDistrict} />
        )}
      </main>

      <Footer />
    </div>
  )
}
