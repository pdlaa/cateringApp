"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase-client"
import { Users, Plus, Pencil, Trash2, Shield, ChefHat, Truck, Loader2 } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog"

type StaffUser = {
  id: number
  name: string
  email: string
  level: "admin" | "owner" | "kurir"
  created_at: string
}

export default function OwnerStaffPage() {
  const [users, setUsers] = useState<StaffUser[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Form Fields
  const [editingId, setEditingId] = useState<number | null>(null)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [level, setLevel] = useState<"admin" | "owner" | "kurir">("admin")

  const supabase = createClient()

  useEffect(() => {
    loadStaffUsers()
  }, [])

  const loadStaffUsers = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from("users")
        .select("id, name, email, level, created_at")
        .order("level", { ascending: true })

      if (error) throw error
      if (data) {
        setUsers(data as StaffUser[])
      }
    } catch (err) {
      console.error(err)
      toast.error("Gagal memuat daftar staff")
    } finally {
      setLoading(false)
    }
  }

  const handleOpenCreateModal = () => {
    setEditingId(null)
    setName("")
    setEmail("")
    setPassword("")
    setLevel("admin")
    setModalOpen(true)
  }

  const handleOpenEditModal = (user: StaffUser) => {
    setEditingId(user.id)
    setName(user.name)
    setEmail(user.email)
    setPassword("") // keep blank if not changing
    setLevel(user.level)
    setModalOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus akun staff ini?")) return

    try {
      const { error } = await supabase
        .from("users")
        .delete()
        .eq("id", id)

      if (error) throw error
      toast.success("Akun staff berhasil dihapus")
      loadStaffUsers()
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || "Gagal menghapus akun staff")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !email || (!editingId && !password)) return

    setSubmitting(true)

    try {
      if (editingId) {
        // Update user
        const updateData: any = {
          name,
          email,
          level,
          updated_at: new Date().toISOString()
        }
        if (password) {
          updateData.password = password
        }

        const { error } = await supabase
          .from("users")
          .update(updateData)
          .eq("id", editingId)

        if (error) throw error
        toast.success("Akun staff berhasil diupdate")
      } else {
        // Create user
        // Note: For full auth, staff must sign up, but inserting here populates their profile database row.
        const { error } = await supabase
          .from("users")
          .insert({
            name,
            email,
            password,
            level,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })

        if (error) throw error
        toast.success("Staff baru berhasil terdaftar di database profile")
      }

      setModalOpen(false)
      loadStaffUsers()
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || "Gagal menyimpan akun staff")
    } finally {
      setSubmitting(false)
    }
  }

  const getRoleIcon = (lvl: string) => {
    if (lvl === "owner") return <ChefHat className="w-4 h-4 text-yellow-500" />
    if (lvl === "admin") return <Shield className="w-4 h-4 text-red-500" />
    return <Truck className="w-4 h-4 text-indigo-500" />
  }

  const getRoleClass = (lvl: string) => {
    if (lvl === "owner") return "bg-yellow-100 text-yellow-700"
    if (lvl === "admin") return "bg-red-100 text-red-700"
    return "bg-indigo-100 text-indigo-700"
  }

  return (
    <div className="space-y-6 text-black bg-[#FAF6EE] min-h-[90vh] pb-10">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display uppercase tracking-tight">Kelola Staff Internal</h1>
          <p className="text-gray-500 mt-1 font-semibold">Lihat dan konfigurasikan level akses staff katering eMAKAN.</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/owner"
            className="comic-btn-outline px-4 py-2 text-xs font-bold"
          >
            ← Kembali Dashboard
          </Link>
          <button
            onClick={handleOpenCreateModal}
            className="comic-btn-primary px-4 py-2 text-xs flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Tambah Staff
          </button>
        </div>
      </div>

      {/* List Table */}
      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="w-12 h-12 mx-auto text-gray-400 animate-spin" />
          <p className="text-gray-500 mt-2 font-bold">Memuat data staff...</p>
        </div>
      ) : users.length === 0 ? (
        <div className="bg-white rounded-xl border-3 border-black p-12 text-center shadow-comic">
          <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-display mb-2">BELUM ADA STAFF</h3>
          <p className="text-gray-500 mb-4">Tambahkan akun staff katering pertama Anda.</p>
          <button onClick={handleOpenCreateModal} className="comic-btn-primary px-6 py-2.5 text-sm">
            Tambah Staff Pertama
          </button>
        </div>
      ) : (
        <div className="comic-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-semibold">
              <thead className="bg-[#FAF6EE] border-b-3 border-black text-xs font-extrabold uppercase tracking-wider text-black">
                <tr>
                  <th className="px-6 py-4 text-left border-r-2 border-black">Nama Staff</th>
                  <th className="px-6 py-4 text-left border-r-2 border-black">Email</th>
                  <th className="px-6 py-4 text-left border-r-2 border-black">Role / Level</th>
                  <th className="px-6 py-4 text-left border-r-2 border-black">Terdaftar</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-black/10 bg-white">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-yellow-50/20">
                    <td className="px-6 py-4 border-r-2 border-black/10 font-bold uppercase">
                      {u.name}
                    </td>
                    
                    <td className="px-6 py-4 border-r-2 border-black/10">
                      {u.email}
                    </td>

                    <td className="px-6 py-4 border-r-2 border-black/10">
                      <div className="flex items-center gap-1.5">
                        <span className={`px-2.5 py-1 text-[10px] uppercase font-extrabold border border-black rounded flex items-center gap-1 ${getRoleClass(u.level)}`}>
                          {getRoleIcon(u.level)}
                          <span>{u.level}</span>
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 border-r-2 border-black/10 text-xs text-black/60">
                      {new Date(u.created_at).toLocaleDateString("id-ID", {
                        day: "numeric", month: "long", year: "numeric"
                      })}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleOpenEditModal(u)}
                          className="comic-btn-outline px-3 py-1.5 text-[10px] font-bold"
                        >
                          <Pencil className="w-3.5 h-3.5 inline mr-1" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(u.id)}
                          className="comic-btn bg-red-100 hover:bg-red-200 text-red-600 border-2 border-black px-3 py-1.5 text-[10px] font-bold"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline mr-1" />
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Dialog Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md bg-white border-4 border-black rounded-2xl shadow-comic p-6">
          <DialogHeader className="border-b-2 border-black pb-3">
            <DialogTitle className="font-display text-2xl uppercase">
              {editingId ? "Edit Akun Staff" : "Daftarkan Staff Baru"}
            </DialogTitle>
            <DialogDescription className="font-semibold text-gray-500 text-xs">
              Isi data detail di bawah ini. Harap daftarkan juga email ini di modul Auth pendaftaran staff.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 pt-4 font-semibold text-sm">
            
            {/* Name */}
            <div>
              <label className="text-xs uppercase font-extrabold text-black/60 block mb-1">Nama Lengkap *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Rian Kurniawan"
                className="w-full px-3 py-2 bg-[#FAF6EE] border-2 border-black rounded focus:outline-none"
              />
            </div>

            {/* Email */}
            <div>
              <label className="text-xs uppercase font-extrabold text-black/60 block mb-1">Email Internal *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="rian@emakan.app"
                className="w-full px-3 py-2 bg-[#FAF6EE] border-2 border-black rounded focus:outline-none"
              />
            </div>

            {/* Password */}
            <div>
              <label className="text-xs uppercase font-extrabold text-black/60 block mb-1">
                Password {editingId ? "(Kosongkan jika tidak diganti)" : "*"}
              </label>
              <input
                type="password"
                required={!editingId}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 bg-[#FAF6EE] border-2 border-black rounded focus:outline-none"
              />
            </div>

            {/* Level selection */}
            <div>
              <label className="text-xs uppercase font-extrabold text-black/60 block mb-1">Akses Level (Role) *</label>
              <div className="grid grid-cols-3 gap-2 mt-1">
                {(["admin", "owner", "kurir"] as const).map((r) => (
                  <label key={r} className="cursor-pointer">
                    <input
                      type="radio"
                      name="level"
                      value={r}
                      checked={level === r}
                      onChange={() => setLevel(r)}
                      className="peer sr-only"
                    />
                    <div className="p-3 border-2 border-black rounded-lg text-center font-bold text-xs uppercase bg-[#FAF6EE] peer-checked:bg-yellow-300 peer-checked:shadow-comic-sm hover:bg-yellow-50 transition-all select-none">
                      {r}
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <DialogFooter className="border-t-2 border-black pt-4 gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="comic-btn-outline px-4 py-2 text-xs font-bold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="comic-btn bg-[#FED766] text-black hover:bg-[#ffe394] px-5 py-2 text-xs font-bold border-2 border-black"
              >
                {submitting ? "Menyimpan..." : "Simpan Akun"}
              </button>
            </DialogFooter>

          </form>
        </DialogContent>
      </Dialog>

    </div>
  )
}
