"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react"

export interface Dam {
  id: string
  name: string
  district: string
  // Water level as percentage of capacity (0-100)
  waterlevel: number
  maxCapacity: number
  gateOpenThreshold: number
  lastUpdated: string
  status: "good" | "caution" | "critical"
  // Whether this dam is manually marked as at risk / alert zone
  isAtRisk?: boolean
  // Manual status override - if set, this takes precedence over auto-calculation
  manualStatus?: "good" | "caution" | "critical"
  image?: string
  description?: string
  // Additional hydraulic data
  // Current status
  currentLevelFt?: number
  dischargeRateMcmPerHour?: number
  gateOpenings?: number
  inflowMcmPerHour?: number
  outflowMcmPerHour?: number
  gates?: { gateNumber: number }[]
  // Tank data
  fslFt?: number // Full Supply Level
  hflFt?: number // High Flood Level
  btlFt?: number // Bed / Bottom Level
  capacityAtFslMcm?: number
}

export interface Admin {
  id: string
  name: string
  email: string
  password: string
  district: string
  createdAt: string
  status: "active" | "inactive"
  role?: "super-admin" | "admin"
}

export interface District {
  id: string
  name: string
}

interface DataStoreContextType {
  // Dams
  dams: Dam[]
  addDam: (dam: Omit<Dam, "id" | "lastUpdated" | "status">) => void
  updateDam: (id: string, updates: Partial<Dam>) => void
  deleteDam: (id: string) => void
  getDamsByDistrict: (district: string) => Dam[]
  
  // Admins
  admins: Admin[]
  addAdmin: (admin: Omit<Admin, "id" | "createdAt">) => void
  updateAdmin: (id: string, updates: Partial<Admin>) => void
  deleteAdmin: (id: string) => void
  getAdminByEmail: (email: string) => Admin | undefined
  
  // Districts
  districts: District[]
  addDistrict: (district: Omit<District, "id">) => void
  deleteDistrict: (id: string) => void
  
  // Auth
  currentUser: Admin | null
  login: (email: string, password: string, role: "admin" | "super-admin") => boolean
  logout: () => void
  isAuthenticated: boolean
  isSuperAdmin: boolean
}

const DataStoreContext = createContext<DataStoreContextType | undefined>(undefined)

const STORAGE_KEYS = {
  DAMS: "dam-status-dams",
  ADMINS: "dam-status-admins",
  DISTRICTS: "dam-status-districts",
  CURRENT_USER: "dam-status-current-user",
}

// Initialize default data
const getDefaultData = () => {
  const defaultDistricts: District[] = [
    { id: "1", name: "Jaffna" },
    { id: "2", name: "Kilinochchi" },
    { id: "3", name: "Mullaitivu" },
    { id: "4", name: "Vavuniya" },
    { id: "5", name: "Mannar" },
  ]

  const defaultAdmins: Admin[] = [
    {
      id: "admin-1",
      name: "Super Admin",
      email: "admin@gmail.com",
      password: "Admin",
      district: "",
      createdAt: new Date().toISOString(),
      status: "active",
      role: "super-admin",
    },
  ]

  const defaultDams: Dam[] = [
    {
      id: "jaf-1",
      name: "Jaffna Reservoir",
      district: "Jaffna",
      waterlevel: 72,
      maxCapacity: 100,
      gateOpenThreshold: 80,
      lastUpdated: new Date().toISOString(),
      status: "caution",
      isAtRisk: false,
    },
    {
      id: "jaf-2",
      name: "Point Pedro Tank",
      district: "Jaffna",
      waterlevel: 58,
      maxCapacity: 80,
      gateOpenThreshold: 70,
      lastUpdated: new Date().toISOString(),
      status: "caution",
      isAtRisk: false,
    },
    {
      id: "kil-1",
      name: "Kilinochchi Basin",
      district: "Kilinochchi",
      waterlevel: 58,
      maxCapacity: 90,
      gateOpenThreshold: 75,
      lastUpdated: new Date().toISOString(),
      status: "caution",
      isAtRisk: false,
    },
    {
      id: "mul-1",
      name: "Mullaitivu Lagoon",
      district: "Mullaitivu",
      waterlevel: 85,
      maxCapacity: 100,
      gateOpenThreshold: 85,
      lastUpdated: new Date().toISOString(),
      status: "good",
      isAtRisk: false,
    },
    {
      id: "vav-1",
      name: "Vavuniya Tank",
      district: "Vavuniya",
      waterlevel: 65,
      maxCapacity: 95,
      gateOpenThreshold: 80,
      lastUpdated: new Date().toISOString(),
      status: "caution",
      isAtRisk: false,
    },
    {
      id: "man-1",
      name: "Mannar Dam",
      district: "Mannar",
      waterlevel: 45,
      maxCapacity: 100,
      gateOpenThreshold: 70,
      lastUpdated: new Date().toISOString(),
      status: "critical",
      isAtRisk: true,
    },
  ]

  return { defaultDistricts, defaultAdmins, defaultDams }
}

// Calculate dam status based on water level and risk
const calculateDamStatus = (
  waterlevel: number,
  maxCapacity: number,
  isAtRisk?: boolean,
  manualStatus?: "good" | "caution" | "critical"
): "good" | "caution" | "critical" => {
  // If manual status is set, use it (admins have full control)
  if (manualStatus) {
    return manualStatus
  }
  
  // If explicitly marked as at risk
  if (isAtRisk) {
    return "critical"
  }
  
  // Calculate percentage (waterlevel is already a percentage 0-100)
  const percentage = waterlevel
  
  // Auto-red alert when water level reaches 100% capacity
  if (percentage >= 100) {
    return "critical"
  }
  
  // Otherwise calculate based on percentage
  if (percentage >= 75) return "good"
  if (percentage >= 50) return "caution"
  return "critical"
}

export function DataStoreProvider({ children }: { children: ReactNode }) {
  const [dams, setDams] = useState<Dam[]>([])
  const [admins, setAdmins] = useState<Admin[]>([])
  const [districts, setDistricts] = useState<District[]>([])
  const [currentUser, setCurrentUser] = useState<Admin | null>(null)

  // Load data from localStorage on mount
  useEffect(() => {
    const { defaultDistricts, defaultAdmins, defaultDams } = getDefaultData()

    // Load districts
    const storedDistricts = localStorage.getItem(STORAGE_KEYS.DISTRICTS)
    if (storedDistricts) {
      setDistricts(JSON.parse(storedDistricts))
    } else {
      setDistricts(defaultDistricts)
      localStorage.setItem(STORAGE_KEYS.DISTRICTS, JSON.stringify(defaultDistricts))
    }

    // Load admins
    const storedAdmins = localStorage.getItem(STORAGE_KEYS.ADMINS)
    if (storedAdmins) {
      setAdmins(JSON.parse(storedAdmins))
    } else {
      setAdmins(defaultAdmins)
      localStorage.setItem(STORAGE_KEYS.ADMINS, JSON.stringify(defaultAdmins))
    }

    // Load dams
    const storedDams = localStorage.getItem(STORAGE_KEYS.DAMS)
    if (storedDams) {
      setDams(JSON.parse(storedDams))
    } else {
      setDams(defaultDams)
      localStorage.setItem(STORAGE_KEYS.DAMS, JSON.stringify(defaultDams))
    }

    // Load current user
    const storedUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER)
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser))
    }
  }, [])

  // Save dams to localStorage whenever they change
  useEffect(() => {
    if (dams.length > 0) {
      localStorage.setItem(STORAGE_KEYS.DAMS, JSON.stringify(dams))
    }
  }, [dams])

  // Save admins to localStorage whenever they change
  useEffect(() => {
    if (admins.length > 0) {
      localStorage.setItem(STORAGE_KEYS.ADMINS, JSON.stringify(admins))
    }
  }, [admins])

  // Save districts to localStorage whenever they change
  useEffect(() => {
    if (districts.length > 0) {
      localStorage.setItem(STORAGE_KEYS.DISTRICTS, JSON.stringify(districts))
    }
  }, [districts])

  const addDam = (damData: Omit<Dam, "id" | "lastUpdated" | "status">) => {
    const newDam: Dam = {
      ...damData,
      id: `dam-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      lastUpdated: new Date().toISOString(),
      status: calculateDamStatus(
        damData.waterlevel,
        damData.maxCapacity,
        damData.isAtRisk,
        damData.manualStatus
      ),
    }
    setDams((prev) => [...prev, newDam])
  }

  const updateDam = (id: string, updates: Partial<Dam>) => {
    setDams((prev) =>
      prev.map((dam) => {
        if (dam.id === id) {
          const updated = { ...dam, ...updates, lastUpdated: new Date().toISOString() }
          // Recalculate status (manualStatus takes precedence if set)
          updated.status = calculateDamStatus(
            updated.waterlevel,
            updated.maxCapacity,
            updated.isAtRisk,
            updated.manualStatus
          )
          return updated
        }
        return dam
      })
    )
  }

  const deleteDam = (id: string) => {
    setDams((prev) => prev.filter((dam) => dam.id !== id))
  }

  const getDamsByDistrict = (district: string) => {
    return dams.filter((dam) => dam.district === district)
  }

  const addAdmin = (adminData: Omit<Admin, "id" | "createdAt">) => {
    const newAdmin: Admin = {
      ...adminData,
      id: `admin-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    }
    setAdmins((prev) => [...prev, newAdmin])
  }

  const updateAdmin = (id: string, updates: Partial<Admin>) => {
    setAdmins((prev) => prev.map((admin) => (admin.id === id ? { ...admin, ...updates } : admin)))
  }

  const deleteAdmin = (id: string) => {
    setAdmins((prev) => prev.filter((admin) => admin.id !== id))
  }

  const getAdminByEmail = (email: string) => {
    return admins.find((admin) => admin.email === email)
  }

  const addDistrict = (districtData: Omit<District, "id">) => {
    const newDistrict: District = {
      ...districtData,
      id: `district-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    }
    setDistricts((prev) => [...prev, newDistrict])
  }

  const deleteDistrict = (id: string) => {
    setDistricts((prev) => prev.filter((district) => district.id !== id))
  }

  const login = (email: string, password: string, role: "admin" | "super-admin"): boolean => {
    const user = getAdminByEmail(email)
    if (!user) return false
    if (user.status !== "active") return false
    if (user.password !== password) return false

    // Enforce role on login screen
    if (role === "super-admin" && user.role !== "super-admin") return false
    if (role === "admin" && user.role === "super-admin") return false

    // Ensure default role for district admins
    const normalizedUser: Admin = { ...user, role: user.role || "admin" }
    setCurrentUser(normalizedUser)
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(normalizedUser))
    return true
  }

  const logout = () => {
    setCurrentUser(null)
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER)
  }

  const isAuthenticated = currentUser !== null
  const isSuperAdmin = currentUser?.role === "super-admin"

  return (
    <DataStoreContext.Provider
      value={{
        dams,
        addDam,
        updateDam,
        deleteDam,
        getDamsByDistrict,
        admins,
        addAdmin,
        updateAdmin,
        deleteAdmin,
        getAdminByEmail,
        districts,
        addDistrict,
        deleteDistrict,
        currentUser,
        login,
        logout,
        isAuthenticated,
        isSuperAdmin,
      }}
    >
      {children}
    </DataStoreContext.Provider>
  )
}

export function useDataStore() {
  const context = useContext(DataStoreContext)
  if (context === undefined) {
    throw new Error("useDataStore must be used within a DataStoreProvider")
  }
  return context
}

