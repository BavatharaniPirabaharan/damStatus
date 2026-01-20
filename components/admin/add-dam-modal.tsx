"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { X } from "lucide-react"
import { useDataStore } from "@/lib/data-store"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface AddDamModalProps {
  district: string
  onClose: () => void
}

export default function AddDamModal({ district, onClose }: AddDamModalProps) {
  const [name, setName] = useState("")
  const [waterlevel, setWaterlevel] = useState(50)
  const [maxCapacity, setMaxCapacity] = useState(100)
  const [gateOpenThreshold, setGateOpenThreshold] = useState(80)
  const [isAtRisk, setIsAtRisk] = useState(false)
  const [image, setImage] = useState("")
  const [description, setDescription] = useState("")
  const [currentLevelFt, setCurrentLevelFt] = useState(0)
  const [dischargeRate, setDischargeRate] = useState(0)
  const [gateOpenings, setGateOpenings] = useState(0)
  const [fslFt, setFslFt] = useState(0)
  const [hflFt, setHflFt] = useState(0)
  const [btlFt, setBtlFt] = useState(0)
  const [capacityAtFslMcm, setCapacityAtFslMcm] = useState(0)
  const [manualStatus, setManualStatus] = useState<"good" | "caution" | "critical" | "">("")
  const [inflow, setInflow] = useState(0)
  const [outflow, setOutflow] = useState(0)
  const [gates, setGates] = useState<{ gateNumber: number }[]>([{ gateNumber: 1 }])
  const { addDam } = useDataStore()

  const handleSave = () => {
    if (!name.trim()) {
      alert("Please enter a dam name")
      return
    }

    addDam({
      name: name.trim(),
      district,
      waterlevel,
      maxCapacity,
      gateOpenThreshold,
      isAtRisk,
      manualStatus: manualStatus || undefined,
      image: image || undefined,
      description: description || undefined,
      currentLevelFt: currentLevelFt || undefined,
      dischargeRateMcmPerHour: dischargeRate || undefined,
      gateOpenings: gateOpenings || undefined,
      inflowMcmPerHour: inflow || undefined,
      outflowMcmPerHour: outflow || undefined,
      gates,
      fslFt: fslFt || undefined,
      hflFt: hflFt || undefined,
      btlFt: btlFt || undefined,
      capacityAtFslMcm: capacityAtFslMcm || undefined,
    })
    onClose()
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setImage(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between pb-4 border-b">
          <CardTitle>Add New Dam - {district}</CardTitle>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </CardHeader>

        <CardContent className="pt-6 space-y-6">
          <div>
            <Label htmlFor="name">Dam Name *</Label>
            <Input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter dam name"
              className="mt-1"
              required
            />
          </div>

          <div>
            <Label htmlFor="waterlevel">Current Water Level (%)</Label>
            <Input
              id="waterlevel"
              type="number"
              min="0"
              max="100"
              value={waterlevel}
              onChange={(e) => setWaterlevel(Number(e.target.value))}
              className="mt-1"
            />
            <div className="mt-2 w-full bg-muted rounded-full h-3">
              <div
                className={`h-3 rounded-full transition-all ${
                  waterlevel >= 75 ? "bg-green-500" : waterlevel >= 50 ? "bg-yellow-500" : "bg-destructive"
                }`}
                style={{ width: `${waterlevel}%` }}
              ></div>
            </div>
          </div>

          <div>
            <Label htmlFor="maxCapacity">Max Capacity (MCM)</Label>
            <Input
              id="maxCapacity"
              type="number"
              min="0"
              value={maxCapacity}
              onChange={(e) => setMaxCapacity(Number(e.target.value))}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="gateOpenThreshold">Gate Opening Threshold (%)</Label>
            <Input
              id="gateOpenThreshold"
              type="number"
              min="0"
              max="100"
              value={gateOpenThreshold}
              onChange={(e) => setGateOpenThreshold(Number(e.target.value))}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="inflow">Inflow (MCM/hr)</Label>
            <Input id="inflow" type="number" min="0" value={inflow} onChange={(e) => setInflow(Number(e.target.value))} className="mt-1" />
          </div>

          <div>
            <Label htmlFor="outflow">Outflow (MCM/hr)</Label>
            <Input id="outflow" type="number" min="0" value={outflow} onChange={(e) => setOutflow(Number(e.target.value))} className="mt-1" />
          </div>

          {/* Status Selection */}
          <div>
            <Label htmlFor="manualStatus">Dam Status *</Label>
            <Select
              value={manualStatus || "auto"}
              onValueChange={(value) => setManualStatus(value === "auto" ? "" : (value as "good" | "caution" | "critical"))}
            >
              <SelectTrigger id="manualStatus" className="mt-1">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="auto">Auto (Based on water level)</SelectItem>
                <SelectItem value="good">Good</SelectItem>
                <SelectItem value="caution">Caution</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">
              {manualStatus
                ? `Status will be set to: ${manualStatus.toUpperCase()}`
                : "Status will be automatically calculated based on water level"}
            </p>
          </div>

          <div className="border rounded-lg p-4 space-y-2">
            <p className="font-semibold text-foreground">Gates</p>
            <p className="text-xs text-muted-foreground">Default is 1 gate. Super admin can add more gates later.</p>
            <div className="flex flex-wrap gap-2">
              {gates.map((g, idx) => (
                <div key={`${g.gateNumber}-${idx}`} className="px-3 py-1 rounded-full border text-sm">
                  Gate #{g.gateNumber}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <Label htmlFor="isAtRisk" className="text-base font-semibold">Mark as At Risk</Label>
              <p className="text-xs text-muted-foreground mt-1">Mark this dam as at risk (will show red alert)</p>
            </div>
            <Switch id="isAtRisk" checked={isAtRisk} onCheckedChange={setIsAtRisk} />
          </div>

          <div>
            <Label htmlFor="image">Dam Image (optional)</Label>
            <Input
              id="image"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="mt-1"
            />
            {image && (
              <div className="mt-2">
                <img src={image} alt="Dam preview" className="w-full h-48 object-cover rounded-lg border" />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setImage("")}
                  className="mt-2"
                >
                  Remove Image
                </Button>
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a description about this dam..."
              className="mt-1"
              rows={4}
            />
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <Button onClick={onClose} variant="outline" className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleSave} className="flex-1">
              Add Dam
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

