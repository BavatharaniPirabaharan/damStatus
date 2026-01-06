"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { X } from "lucide-react"
import { useDataStore } from "@/lib/data-store"

interface AddAdminModalProps {
  onClose: () => void
}

export default function AddAdminModal({ onClose }: AddAdminModalProps) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [district, setDistrict] = useState("")
  const { addAdmin, districts, getAdminByEmail } = useDataStore()

  const handleSave = () => {
    if (!name.trim() || !email.trim() || !password.trim() || !district) {
      alert("Please fill in all fields")
      return
    }

    // Check if email already exists
    if (getAdminByEmail(email)) {
      alert("An admin with this email already exists")
      return
    }

    // Generate email based on district if not provided
    const finalEmail = email.trim() || `${district.toLowerCase()}@gmail.com`
    const finalPassword = password.trim() || district

    addAdmin({
      name: name.trim(),
      email: finalEmail,
      password: finalPassword,
      district,
      status: "active",
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="flex flex-row items-center justify-between pb-4 border-b">
          <CardTitle>Add New Admin</CardTitle>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </CardHeader>

        <CardContent className="pt-6 space-y-6">
          {/* Name */}
          <div>
            <Label htmlFor="name">Full Name *</Label>
            <Input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter admin name"
              className="mt-1"
              required
            />
          </div>

          {/* District */}
          <div>
            <Label htmlFor="district">District *</Label>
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

          {/* Email */}
          <div>
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={district ? `${district.toLowerCase()}@gmail.com` : "Enter email"}
              className="mt-1"
              required
            />
            <p className="text-xs text-muted-foreground mt-1">
              Default: {district ? `${district.toLowerCase()}@gmail.com` : "district@gmail.com"}
            </p>
          </div>

          {/* Password */}
          <div>
            <Label htmlFor="password">Password *</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={district ? district : "Enter password"}
              className="mt-1"
              required
            />
            <p className="text-xs text-muted-foreground mt-1">
              Default: {district ? district : "district name"}
            </p>
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <Button onClick={onClose} variant="outline" className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleSave} className="flex-1">
              Add Admin
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

