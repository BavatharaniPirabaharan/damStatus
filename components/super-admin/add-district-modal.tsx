"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { X } from "lucide-react"
import { useDataStore } from "@/lib/data-store"

interface AddDistrictModalProps {
  onClose: () => void
}

export default function AddDistrictModal({ onClose }: AddDistrictModalProps) {
  const [name, setName] = useState("")
  const { addDistrict, districts } = useDataStore()

  const handleSave = () => {
    if (!name.trim()) {
      alert("Please enter a district name")
      return
    }

    // Check if district already exists
    if (districts.some((d) => d.name.toLowerCase() === name.trim().toLowerCase())) {
      alert("A district with this name already exists")
      return
    }

    addDistrict({
      name: name.trim(),
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="flex flex-row items-center justify-between pb-4 border-b">
          <CardTitle>Add New District</CardTitle>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </CardHeader>

        <CardContent className="pt-6 space-y-6">
          <div>
            <Label htmlFor="name">District Name *</Label>
            <Input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter district name"
              className="mt-1"
              required
            />
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <Button onClick={onClose} variant="outline" className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleSave} className="flex-1">
              Add District
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

