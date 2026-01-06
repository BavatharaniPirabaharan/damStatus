"use client"

import { Button } from "@/components/ui/button"
import { useDataStore } from "@/lib/data-store"

interface NavigationProps {
  currentDistrict: string | null
  setCurrentDistrict: (district: string | null) => void
}

export default function Navigation({ currentDistrict, setCurrentDistrict }: NavigationProps) {
  const { districts, dams } = useDataStore()
  
  // Get districts that have dams
  const districtsWithDams = districts.filter((district) =>
    dams.some((dam) => dam.district === district.name)
  )

  return (
    <nav className="bg-card border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center gap-2 overflow-x-auto py-4">
          <Button
            variant={currentDistrict === null ? "default" : "outline"}
            onClick={() => setCurrentDistrict(null)}
            className="whitespace-nowrap"
          >
            Home
          </Button>
          {districtsWithDams.map((district) => (
            <Button
              key={district.id}
              variant={currentDistrict === district.name ? "default" : "outline"}
              onClick={() => setCurrentDistrict(district.name)}
              className="whitespace-nowrap"
            >
              {district.name}
            </Button>
          ))}
        </div>
      </div>
    </nav>
  )
}
