"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { X } from "lucide-react"
import { useDataStore, type Dam } from "@/lib/data-store"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface EditDamModalProps {
  dam: Dam
  onClose: () => void
}

export default function EditDamModal({ dam, onClose }: EditDamModalProps) {
  const [name, setName] = useState(dam.name)
  const [waterlevel, setWaterlevel] = useState(dam.waterlevel)
  const [maxCapacity, setMaxCapacity] = useState(dam.maxCapacity)
  const [gateOpenThreshold, setGateOpenThreshold] = useState(dam.gateOpenThreshold)
  const [isAtRisk, setIsAtRisk] = useState(dam.isAtRisk || false)
  const [image, setImage] = useState(dam.image || "")
  const [description, setDescription] = useState(dam.description || "")
  const [currentLevelFt, setCurrentLevelFt] = useState(dam.currentLevelFt ?? 0)
  const [dischargeRate, setDischargeRate] = useState(dam.dischargeRateMcmPerHour ?? 0)
  const [gateOpenings, setGateOpenings] = useState(dam.gateOpenings ?? 0)
  const [fslFt, setFslFt] = useState(dam.fslFt ?? 0)
  const [hflFt, setHflFt] = useState(dam.hflFt ?? 0)
  const [btlFt, setBtlFt] = useState(dam.btlFt ?? 0)
  const [capacityAtFslMcm, setCapacityAtFslMcm] = useState(dam.capacityAtFslMcm ?? 0)
  const [manualStatus, setManualStatus] = useState<"good" | "caution" | "critical" | "">(
    dam.manualStatus || ""
  )
  const { updateDam, isSuperAdmin, districts } = useDataStore()
  const [district, setDistrict] = useState(dam.district)
  const [inflow, setInflow] = useState(dam.inflowMcmPerHour ?? 0)
  const [outflow, setOutflow] = useState(dam.outflowMcmPerHour ?? 0)
  const [gates, setGates] = useState<{ gateNumber: number }[]>(dam.gates || [{ gateNumber: 1 }])

  const handleSave = () => {
    if (!name.trim()) {
      alert("Please enter a dam name")
      return
    }

    if (waterlevel < 0 || waterlevel > 100) {
      alert("Water level must be between 0 and 100%")
      return
    }

    if (maxCapacity <= 0) {
      alert("Max capacity must be greater than 0")
      return
    }

    updateDam(dam.id, {
      name: name.trim(),
      district: isSuperAdmin ? district : dam.district,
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
      gates: isSuperAdmin ? gates : dam.gates,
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
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <CardHeader className="flex flex-row items-center justify-between pb-4 border-b flex-shrink-0">
          <CardTitle>Edit Dam - {dam.name}</CardTitle>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </CardHeader>

        <CardContent className="pt-6 space-y-6 overflow-y-auto flex-1">
          {/* Dam Name */}
          <div>
            <Label htmlFor="name">Dam Name *</Label>
            <Input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1"
              required
            />
          </div>

          {/* District (super admin only) */}
          {isSuperAdmin && (
            <div>
              <Label htmlFor="district">District</Label>
              <Select value={district} onValueChange={setDistrict}>
                <SelectTrigger id="district" className="mt-1">
                  <SelectValue placeholder="Select district" />
                </SelectTrigger>
                <SelectContent>
                  {districts.map((d) => (
                    <SelectItem key={d.id} value={d.name}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Current Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="waterlevel">Current Capacity (%)</Label>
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
              <Label htmlFor="currentLevelFt">Current Water Level (ft)</Label>
              <Input
                id="currentLevelFt"
                type="number"
                value={currentLevelFt}
                onChange={(e) => setCurrentLevelFt(Number(e.target.value))}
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
              <Label htmlFor="gateOpenings">Gate Openings (number of gates open)</Label>
              <Input
                id="gateOpenings"
                type="number"
                min="0"
                value={gateOpenings}
                onChange={(e) => setGateOpenings(Number(e.target.value))}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="dischargeRate">Discharge Rate (MCM/hr)</Label>
              <Input
                id="dischargeRate"
                type="number"
                min="0"
                value={dischargeRate}
                onChange={(e) => setDischargeRate(Number(e.target.value))}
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
          </div>

          {/* Gates (super admin can add; admins only edit value fields above) */}
          <div className="border rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-foreground">Gates</p>
                <p className="text-xs text-muted-foreground">Gate numbers (only super admin can add/remove)</p>
              </div>
              {isSuperAdmin && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setGates((prev) => [...prev, { gateNumber: (prev.at(-1)?.gateNumber || 0) + 1 }])}
                >
                  Add Gate
                </Button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {gates.map((g, idx) => (
                <div key={`${g.gateNumber}-${idx}`} className="px-3 py-1 rounded-full border text-sm">
                  Gate #{g.gateNumber}
                </div>
              ))}
              {gates.length === 0 && <p className="text-sm text-muted-foreground">No gates defined</p>}
            </div>
          </div>

          {/* Tank Data */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border rounded-lg p-4">
            <div>
              <Label htmlFor="fslFt">FSL (ft)</Label>
              <Input
                id="fslFt"
                type="number"
                value={fslFt}
                onChange={(e) => setFslFt(Number(e.target.value))}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="hflFt">HFL (ft)</Label>
              <Input
                id="hflFt"
                type="number"
                value={hflFt}
                onChange={(e) => setHflFt(Number(e.target.value))}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="btlFt">BTL (ft)</Label>
              <Input
                id="btlFt"
                type="number"
                value={btlFt}
                onChange={(e) => setBtlFt(Number(e.target.value))}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="capacityAtFslMcm">Capacity at FSL (MCM)</Label>
              <Input
                id="capacityAtFslMcm"
                type="number"
                value={capacityAtFslMcm}
                onChange={(e) => setCapacityAtFslMcm(Number(e.target.value))}
                className="mt-1"
              />
            </div>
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

          {/* Alert Option */}
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <Label htmlFor="isAtRisk" className="text-base font-semibold">
                Mark as Alert / At Risk
              </Label>
              <p className="text-xs text-muted-foreground mt-1">
                Mark this dam as being in the alert zone. It will be highlighted on the home page.
              </p>
            </div>
            <Switch id="isAtRisk" checked={isAtRisk} onCheckedChange={setIsAtRisk} />
          </div>

          {/* Image Upload */}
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

          {/* Description */}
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

          {/* Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <Button onClick={onClose} variant="outline" className="flex-1 bg-transparent">
              Cancel
            </Button>
            <Button onClick={handleSave} className="flex-1">
              Save Changes
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
