"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useDataStore } from "@/lib/data-store"
import { ReactNode } from "react"

interface ProtectedRouteProps {
  children: ReactNode
  requiredRole?: "admin" | "super-admin"
  redirectTo?: string
}

export default function ProtectedRoute({
  children,
  requiredRole,
  redirectTo = "/",
}: ProtectedRouteProps) {
  const { isAuthenticated, isSuperAdmin, currentUser } = useDataStore()
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated) {
      router.push(redirectTo)
      return
    }

    if (requiredRole === "super-admin" && !isSuperAdmin) {
      router.push("/admin")
      return
    }

    if (requiredRole === "admin" && isSuperAdmin) {
      router.push("/super-admin")
      return
    }
  }, [isAuthenticated, isSuperAdmin, requiredRole, router, redirectTo])

  if (!isAuthenticated) {
    return null
  }

  if (requiredRole === "super-admin" && !isSuperAdmin) {
    return null
  }

  if (requiredRole === "admin" && isSuperAdmin) {
    return null
  }

  return <>{children}</>
}

