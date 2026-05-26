"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import Link from "next/link"
import { Plus, Package, Pencil, Trash2, Loader2, X } from "lucide-react"
import { toast } from "sonner"

type PaketJenis = "Prasmanan" | "Box"
type PaketKategori = "Pernikahan" | "Selamatan" | "Ulang Tahun" | "Studi Tour" | "Rapat"

type Paket = {
  id: number
  nama_paket: string
  jenis_enum: PaketJenis
  kategori_enum: PaketKategori
  jumlah_pax: number
  harga_paket: number
  deskripsi: string | null
  foto1: string | null
  foto2: string | null
  foto3: string | null
}

export default function PaketListPage() {
  const [pakets, setPakets] = useState<Paket[]>([])
  const [loading, setLoading] = useState(true)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [editingPaket, setEditingPaket] = useState<Paket | null>(null)
  const [updating, setUpdating] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [fotoPreviews, setFotoPreviews] = useState<(string | null)[]>([null, null, null])
  
  const supabase = createClient()

  useEffect(() => {
    fetchPakets()
  }, [])

  const fetchPakets = async () => {
    const { data, error } = await supabase
      .from("pakets")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) {
      toast.error("Gagal memuat paket")
    } else {
      setPakets(data || [])
    }
    setLoading(false)
  }

  const handleEdit = (paket: Paket) => {
    setEditingPaket(paket)
    setFotoPreviews([paket.foto1, paket.foto2, paket.foto3])
    setEditDialogOpen(true)
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      toast.error(`Foto ${index + 1} terlalu besar (max 5MB)`)
      return
    }

    setUploading(true)

    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
      const filePath = `pakets/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('paket-fotos')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      const { data } = supabase.storage
        .from('paket-fotos')
        .getPublicUrl(filePath)

      const publicUrl = data.publicUrl
      const newPreviews = [...fotoPreviews]
      newPreviews[index] = publicUrl
      setFotoPreviews(newPreviews)

      toast.success(`Foto ${index + 1} berhasil diupload`)
    } catch (error) {
      console.error("Error uploading foto:", error)
      toast.error(`Gagal upload foto ${index + 1}`)
    } finally {
      setUploading(false)
    }
  }

  const removeFoto = (index: number) => {
    const newPreviews = [...fotoPreviews]
    newPreviews[index] = null
    setFotoPreviews(newPreviews)
  }

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!editingPaket) return

    setUpdating(true)

    const formData = new FormData(e.currentTarget)
    const  PaketData = {
      nama_paket: formData.get("nama_paket") as string,
      jenis_enum: formData.get("jenis_enum") as PaketJenis,
      kategori_enum: formData.get("kategori_enum") as PaketKategori,
      jumlah_pax: parseInt(formData.get("jumlah_pax") as string),
      harga_paket: parseInt(formData.get("harga_paket") as string),
      deskripsi: formData.get("deskripsi") as string,
      foto1: fotoPreviews[0],
      foto2: fotoPreviews[1],
      foto3: fotoPreviews[2],
      updated_at: new Date().toISOString(),
    }

    try {
      const { error } = await supabase
        .from("pakets")
        .update(PaketData)
        .eq("id", editingPaket.id)

      if (error) throw error
      toast.success("Paket berhasil diupdate")
      setEditDialogOpen(false)
      fetchPakets()
    } catch (error) {
      console.error("Error updating paket:", error)
      toast.error("Gagal mengupdate paket")
    } finally {
      setUpdating(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Yakin ingin menghapus paket ini?")) return

    const { error } = await supabase.from("pakets").delete().eq("id", id)
    if (error) {
      toast.error("Gagal menghapus paket")
    } else {
      toast.success("Paket berhasil dihapus")
      fetchPakets()
    }
  }

  return (
    <div className="space-y-6 text-black bg-[#FAF6EE] min-h-[90vh] pb-10">
      
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display uppercase tracking-tight text-black">Kelola Paket</h1>
          <p className="text-gray-500 mt-1 font-semibold">Daftar semua paket catering yang tersedia</p>
        </div>
        <Link 
          href="/admin/paket/create" 
          className="comic-btn-primary px-4 py-2.5 text-xs flex items-center gap-1.5 shadow-comic-sm font-bold uppercase"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Paket</span>
        </Link>
      </div>

      {/* Main Table */}
      {loading ? (
        <div className="text-center py-12">
          <Package className="w-12 h-12 mx-auto text-gray-400 animate-pulse" />
          <p className="text-gray-500 mt-2 font-bold">Memuat paket...</p>
        </div>
      ) : pakets.length === 0 ? (
        <div className="bg-white rounded-xl border-3 border-black p-12 text-center shadow-comic max-w-lg mx-auto py-16">
          <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-display mb-2">Belum Ada Paket</h3>
          <p className="text-gray-500 mb-6 font-semibold">Mulai tambahkan paket catering pertama Anda</p>
          <Link 
            href="/admin/paket/create"
            className="comic-btn-primary px-6 py-2.5 text-sm font-bold uppercase inline-block"
          >
            Tambah Paket Pertama
          </Link>
        </div>

      ) : (
        <div className="comic-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-semibold">
              <thead className="bg-[#FAF6EE] border-b-3 border-black text-xs font-extrabold uppercase tracking-wider text-black">
                <tr>
                  <th className="px-6 py-4 text-left border-r-2 border-black">Nama Paket</th>
                  <th className="px-6 py-4 text-left border-r-2 border-black">Jenis</th>
                  <th className="px-6 py-4 text-left border-r-2 border-black">Kategori</th>
                  <th className="px-6 py-4 text-left border-r-2 border-black">Pax</th>
                  <th className="px-6 py-4 text-left border-r-2 border-black">Harga</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-black/10 bg-white">
                {pakets.map((paket) => (
                  <tr key={paket.id} className={`hover:bg-yellow-50/20 transition-colors ${editingPaket?.id === paket.id ? "bg-yellow-50" : ""}`}>
                    <td className="px-6 py-4 border-r-2 border-black/10 font-bold uppercase">{paket.nama_paket}</td>
                    <td className="px-6 py-4 border-r-2 border-black/10">
                      <span className="px-2 py-0.5 border border-black bg-indigo-100 text-indigo-700 text-[10px] font-extrabold uppercase rounded">
                        {paket.jenis_enum}
                      </span>
                    </td>
                    <td className="px-6 py-4 border-r-2 border-black/10 text-xs text-black/60">{paket.kategori_enum}</td>
                    <td className="px-6 py-4 border-r-2 border-black/10 text-xs">{paket.jumlah_pax} porsi</td>
                    <td className="px-6 py-4 border-r-2 border-black/10 font-extrabold text-[#2D5A4A]">Rp {paket.harga_paket.toLocaleString("id-ID")}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => handleEdit(paket)}
                          className={`comic-btn px-3 py-1.5 text-xs font-bold border-2 border-black flex items-center justify-center gap-1 ${
                            editingPaket?.id === paket.id ? "bg-[#85CDFD] text-black shadow-comic-sm" : "bg-white text-black hover:bg-gray-50"
                          }`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Ubah</span>
                        </button>
                        <button 
                          onClick={() => handleDelete(paket.id)}
                          className="comic-btn bg-red-100 hover:bg-red-200 text-red-600 border-2 border-black px-3 py-1.5 text-xs font-bold"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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

      {/* Inline Comic Form Panel (Below the table when active) */}
      {editingPaket && (
        <div className="comic-card p-6 bg-white rotate-[0.5deg] relative overflow-hidden transition-all duration-300 max-w-3xl mx-auto mt-6">
          <div className="absolute inset-0 bg-halftone pointer-events-none opacity-[0.03]" />
          
          <div className="flex items-center justify-between border-b-3 border-black pb-3 relative z-10 mb-4">
            <h3 className="font-display text-2xl uppercase flex items-center gap-2">
              <Package className="w-6 h-6 text-black" />
              EDIT PAKET MENU: {editingPaket.nama_paket}
            </h3>
            <button 
              onClick={() => setEditingPaket(null)}
              className="w-8 h-8 bg-red-100 hover:bg-red-200 border-2 border-black rounded-lg flex items-center justify-center text-red-600 transition-all shadow-comic-sm"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleUpdate} className="space-y-4 font-semibold text-xs relative z-10">
            {/* Nama Paket */}
            <div>
              <Label className="text-[10px] uppercase font-extrabold text-black/60 block mb-1">Nama Paket *</Label>
              <input 
                name="nama_paket" 
                type="text"
                defaultValue={editingPaket.nama_paket}
                required 
                className="w-full px-3 py-2 bg-[#FAF6EE] border-2 border-black rounded-lg focus:outline-none font-bold text-xs" 
              />
            </div>

            {/* Jenis & Kategori */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-[10px] uppercase font-extrabold text-black/60 block mb-1">Jenis Paket *</Label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <label className="cursor-pointer">
                    <input 
                      type="radio" 
                      name="jenis_enum" 
                      value="Prasmanan" 
                      defaultChecked={editingPaket.jenis_enum === "Prasmanan"}
                      required 
                      className="peer sr-only" 
                    />
                    <div className="p-2 border-2 border-black rounded-lg text-center bg-[#FAF6EE] peer-checked:bg-yellow-300 peer-checked:shadow-comic-sm hover:bg-yellow-50 transition-all font-bold text-[10px] uppercase select-none">
                      Prasmanan
                    </div>
                  </label>
                  <label className="cursor-pointer">
                    <input 
                      type="radio" 
                      name="jenis_enum" 
                      value="Box" 
                      defaultChecked={editingPaket.jenis_enum === "Box"}
                      required 
                      className="peer sr-only" 
                    />
                    <div className="p-2 border-2 border-black rounded-lg text-center bg-[#FAF6EE] peer-checked:bg-yellow-300 peer-checked:shadow-comic-sm hover:bg-yellow-50 transition-all font-bold text-[10px] uppercase select-none">
                      Box
                    </div>
                  </label>
                </div>
              </div>

              <div>
                <Label className="text-[10px] uppercase font-extrabold text-black/60 block mb-1">Kategori *</Label>
                <select 
                  name="kategori_enum" 
                  defaultValue={editingPaket.kategori_enum}
                  required
                  className="w-full px-3 py-2 bg-[#FAF6EE] border-2 border-black rounded-lg focus:outline-none font-bold text-xs mt-1"
                >
                  <option value="Pernikahan">Pernikahan</option>
                  <option value="Selamatan">Selamatan</option>
                  <option value="Ulang Tahun">Ulang Tahun</option>
                  <option value="Studi Tour">Studi Tour</option>
                  <option value="Rapat">Rapat</option>
                </select>
              </div>
            </div>

            {/* Pax & Harga */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-[10px] uppercase font-extrabold text-black/60 block mb-1">Jumlah Pax (Porsi) *</Label>
                <input 
                  name="jumlah_pax" 
                  type="number" 
                  defaultValue={editingPaket.jumlah_pax}
                  required 
                  min="1"
                  className="w-full px-3 py-2 bg-[#FAF6EE] border-2 border-black rounded-lg focus:outline-none font-bold text-xs" 
                />
              </div>
              <div>
                <Label className="text-[10px] uppercase font-extrabold text-black/60 block mb-1">Harga (Rp) *</Label>
                <input 
                  name="harga_paket" 
                  type="number" 
                  defaultValue={editingPaket.harga_paket}
                  required 
                  min="0"
                  className="w-full px-3 py-2 bg-[#FAF6EE] border-2 border-black rounded-lg focus:outline-none font-bold text-xs" 
                />
              </div>
            </div>

            {/* Deskripsi */}
            <div>
              <Label className="text-[10px] uppercase font-extrabold text-black/60 block mb-1">Deskripsi Hidangan</Label>
              <textarea 
                name="deskripsi" 
                defaultValue={editingPaket.deskripsi || ""}
                rows={2}
                className="w-full px-3 py-2 bg-[#FAF6EE] border-2 border-black rounded-lg focus:outline-none font-bold mt-1 resize-none text-xs" 
              />
            </div>

            {/* Upload Foto */}
            <div>
              <Label className="text-[10px] uppercase font-extrabold text-black/60 block mb-1">Foto Paket Hidangan</Label>
              <div className="grid grid-cols-3 gap-3 mt-2">
                {[0, 1, 2].map((index) => (
                  <div key={index} className="relative aspect-square rounded-xl border-2 border-dashed border-black/30 overflow-hidden bg-yellow-50/50 hover:bg-yellow-50 flex items-center justify-center">
                    {fotoPreviews[index] ? (
                      <>
                        <img 
                          src={fotoPreviews[index] || ""} 
                          alt={`Foto ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeFoto(index)}
                          className="absolute top-1 right-1 p-0.5 bg-red-500 rounded-full text-white hover:bg-red-600 shadow border border-black"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-center text-black/40 p-1">
                        <Plus className="w-4 h-4 mb-0.5" />
                        <span className="text-[8px] font-extrabold uppercase">Foto {index + 1}</span>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      onChange={(e) => handleFileChange(e, index)}
                      disabled={uploading}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t-2 border-black pt-4 flex justify-end gap-2">
              <button 
                type="button" 
                onClick={() => setEditingPaket(null)}
                disabled={updating || uploading}
                className="comic-btn-outline px-4 py-2 text-xs font-bold"
              >
                Batal
              </button>
              <button 
                type="submit" 
                disabled={updating || uploading}
                className="comic-btn bg-[#C8796B] hover:bg-[#b05d4f] text-white px-5 py-2 text-xs font-bold border-2 border-black shadow-comic-sm"
              >
                {updating ? (
                  <span className="flex items-center gap-1">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Menyimpan...
                  </span>
                ) : (
                  "Update Paket"
                )}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  )
}