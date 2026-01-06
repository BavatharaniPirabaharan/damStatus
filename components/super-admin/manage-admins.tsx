"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Edit2, Trash2, CheckCircle, XCircle } from "lucide-react"
import { useDataStore, type Admin } from "@/lib/data-store"
import AddAdminModal from "@/components/super-admin/add-admin-modal"

interface ManageAdminsProps {
  onEditAdmin: (admin: Admin) => void
}

export default function ManageAdmins({ onEditAdmin }: ManageAdminsProps) {
  const { admins, deleteAdmin, districts } = useDataStore()
  const [showAddModal, setShowAddModal] = useState(false)

  // Filter out super admin
  const regularAdmins = admins.filter((admin) => admin.email !== "admin@gmail.com")

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this admin?")) {
      deleteAdmin(id)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Manage Admins</h2>
          <p className="text-muted-foreground text-sm mt-1">Control admin access across all districts</p>
        </div>
        <Button className="gap-2" onClick={() => setShowAddModal(true)}>
          <Plus className="w-4 h-4" />
          Add New Admin
        </Button>
      </div>

      {/* Admins Table */}
      <Card className="shadow-md border-0 overflow-hidden">
        <CardHeader className="bg-muted border-b">
          <CardTitle className="text-base">All Admins</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-background">
                  <th className="text-left px-6 py-4 font-semibold text-sm text-foreground">Name</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm text-foreground">Email</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm text-foreground">District</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm text-foreground">Status</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm text-foreground">Created</th>
                  <th className="text-left px-6 py-4 font-semibold text-sm text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {regularAdmins.map((admin) => (
                  <tr key={admin.id} className="border-b hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-foreground">{admin.name}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{admin.email}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-foreground">{admin.district}</td>
                    <td className="px-6 py-4">
                      <div
                        className={`flex items-center gap-2 font-semibold text-sm ${
                          admin.status === "active" ? "text-green-600" : "text-yellow-600"
                        }`}
                      >
                        {admin.status === "active" ? (
                          <>
                            <CheckCircle className="w-4 h-4" />
                            Active
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4" />
                            Inactive
                          </>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {new Date(admin.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => onEditAdmin(admin)} className="gap-2 text-xs">
                        <Edit2 className="w-3 h-3" />
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        className="gap-2 text-xs"
                        onClick={() => handleDelete(admin.id)}
                      >
                        <Trash2 className="w-3 h-3" />
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
                {regularAdmins.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                      No admins found. Add your first admin to get started.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {showAddModal && <AddAdminModal onClose={() => setShowAddModal(false)} />}
    </div>
  )
}
