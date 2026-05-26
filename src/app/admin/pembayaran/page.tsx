"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase-client"
import { CreditCard, Plus, Pencil, Trash2, X, Loader2 } from "lucide-react"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog"

type PaymentMethod = {
  id: number
  metode_pembayaran: string
  detail_jenis_pembayarans: {
    id: number
    no_rek: string | null
    logo: string | null
    krmplah_bayar: string | null
  }[]
}

export default function AdminPaymentMethodsPage() {
  const [methods, setMethods] = useState<PaymentMethod[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  // Form fields
  const [editingId, setEditingId] = useState<number | null>(null)
  const [metodePembayaran, setMetodePembayaran] = useState("")
  const [noRek, setNoRek] = useState("")
  const [logo, setLogo] = useState("")
  const [infoBayar, setInfoBayar] = useState("")

  const supabase = createClient()

  useEffect(() => {
    loadPaymentMethods()
  }, [])

  const loadPaymentMethods = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from("jenis_pembayarans")
        .select("id, metode_pembayaran, detail_jenis_pembayarans (id, no_rek, logo, krmplah_bayar)")

      if (error) throw error
      if (data) {
        setMethods(data as unknown as PaymentMethod[])
      }
    } catch (err) {
      console.error(err)
      toast.error("Gagal memuat metode pembayaran")
    } finally {
      setLoading(false)
    }
  }

  const handleOpenCreateModal = () => {
    setEditingId(null)
    setMetodePembayaran("")
    setNoRek("")
    setLogo("")
    setInfoBayar("")
    setModalOpen(true)
  }

  const handleOpenEditModal = (method: PaymentMethod) => {
    setEditingId(method.id)
    setMetodePembayaran(method.metode_pembayaran)
    const detail = method.detail_jenis_pembayarans?.[0]
    setNoRek(detail?.no_rek || "")
    setLogo(detail?.logo || "")
    setInfoBayar(detail?.krmplah_bayar || "")
    setModalOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus metode pembayaran ini? Ini juga akan menghapus detail rekening terkait.")) return

    try {
      // Cascade delete is usually configured in Postgres, but we can do it manually just in case
      await supabase.from("detail_jenis_pembayarans").delete().eq("id_jenis_pembayaran", id)
      const { error } = await supabase.from("jenis_pembayarans").delete().eq("id", id)
      
      if (error) throw error
      toast.success("Metode pembayaran berhasil dihapus")
      loadPaymentMethods()
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || "Gagal menghapus metode pembayaran")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!metodePembayaran) return

    setSubmitting(true)

    try {
      if (editingId) {
        // 1. Update jenis_pembayarans
        const { error: error1 } = await supabase
          .from("jenis_pembayarans")
          .update({
            metode_pembayaran: metodePembayaran,
            updated_at: new Date().toISOString()
          })
          .eq("id", editingId)

        if (error1) throw error1

        // 2. Check if details row exists, then update or insert
        const { data: existingDetail } = await supabase
          .from("detail_jenis_pembayarans")
          .select("id")
          .eq("id_jenis_pembayaran", editingId)
          .maybeSingle()

        if (existingDetail) {
          const { error: error2 } = await supabase
            .from("detail_jenis_pembayarans")
            .update({
              no_rek: noRek || null,
              logo: logo || null,
              krmplah_bayar: infoBayar || null,
              updated_at: new Date().toISOString()
            })
            .eq("id_jenis_pembayaran", editingId)

          if (error2) throw error2
        } else {
          const { error: error2 } = await supabase
            .from("detail_jenis_pembayarans")
            .insert({
              id_jenis_pembayaran: editingId,
              no_rek: noRek || null,
              logo: logo || null,
              krmplah_bayar: infoBayar || null,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            })

          if (error2) throw error2
        }

        toast.success("Metode pembayaran berhasil diupdate")
      } else {
        // 1. Insert into jenis_pembayarans
        const { data: newMethod, error: error1 } = await supabase
          .from("jenis_pembayarans")
          .insert({
            metode_pembayaran: metodePembayaran,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .select()
          .single()

        if (error1 || !newMethod) throw error1 || new Error("Gagal menyimpan metode pembayaran")

        // 2. Insert into detail_jenis_pembayarans
        const { error: error2 } = await supabase
          .from("detail_jenis_pembayarans")
          .insert({
            id_jenis_pembayaran: newMethod.id,
            no_rek: noRek || null,
            logo: logo || null,
            krmplah_bayar: infoBayar || null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })

        if (error2) throw error2
        toast.success("Metode pembayaran baru berhasil ditambahkan")
      }

      setModalOpen(false)
      loadPaymentMethods()
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || "Gagal menyimpan metode pembayaran")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display uppercase tracking-tight text-black">Metode Pembayaran</h1>
          <p className="text-gray-500 mt-1 font-semibold">Kelola daftar rekening bank atau opsi transfer untuk pembayaran pelanggan.</p>
        </div>
        <button
          onClick={handleOpenCreateModal}
          className="comic-btn-primary px-4 py-2 text-xs flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Tambah Metode
        </button>
      </div>

      {/* List */}
      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="w-12 h-12 mx-auto text-gray-400 animate-spin" />
          <p className="text-gray-500 mt-2 font-bold">Memuat metode pembayaran...</p>
        </div>
      ) : methods.length === 0 ? (
        <div className="bg-white rounded-xl border-3 border-black p-12 text-center shadow-comic">
          <CreditCard className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-display mb-2">BELUM ADA METODE</h3>
          <p className="text-gray-500 mb-4">Tambahkan metode pembayaran bank transfer pertama Anda.</p>
          <button onClick={handleOpenCreateModal} className="comic-btn-primary px-6 py-2.5 text-sm">
            Tambah Metode Pertama
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {methods.map((method) => {
            const detail = method.detail_jenis_pembayarans?.[0]
            
            return (
              <div key={method.id} className="comic-card p-5 bg-white relative overflow-hidden flex flex-col justify-between hover:rotate-1 transition-all">
                <div className="absolute inset-0 bg-halftone pointer-events-none opacity-[0.04]" />
                <div className="space-y-4">
                  
                  {/* Header */}
                  <div className="flex items-center justify-between border-b-2 border-black pb-2">
                    <span className="font-display text-lg uppercase text-black">{method.metode_pembayaran}</span>
                    <CreditCard className="w-5 h-5 text-yellow-500" />
                  </div>

                  {/* Details */}
                  <div className="space-y-2 font-semibold text-xs text-black/80">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-black/40 block">Nomor Rekening</span>
                      <span className="text-sm font-bold tracking-wide">{detail?.no_rek || "Tidak ada rek"}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-black/40 block">Nama Bank/Penerima</span>
                      <span className="text-sm font-bold">{detail?.krmplah_bayar || "Tidak ada info"}</span>
                    </div>
                    {detail?.logo && (
                      <div>
                        <span className="text-[10px] uppercase font-bold text-black/40 block">URL Logo</span>
                        <span className="text-black/50 text-[10px] truncate block">{detail.logo}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-2 border-t border-black/10 pt-4 mt-4">
                  <button
                    onClick={() => handleOpenEditModal(method)}
                    className="comic-btn-outline px-3 py-1.5 text-[10px] font-bold"
                  >
                    <Pencil className="w-3.5 h-3.5 inline mr-1" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(method.id)}
                    className="comic-btn bg-red-100 hover:bg-red-200 text-red-600 border-2 border-black px-3 py-1.5 text-[10px] font-bold"
                  >
                    <Trash2 className="w-3.5 h-3.5 inline mr-1" />
                    Hapus
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md bg-white border-4 border-black rounded-2xl shadow-comic p-6">
          <DialogHeader className="border-b-2 border-black pb-3">
            <DialogTitle className="font-display text-2xl uppercase">
              {editingId ? "Edit Metode Pembayaran" : "Tambah Metode Pembayaran"}
            </DialogTitle>
            <DialogDescription className="font-semibold text-gray-500 text-xs">
              Masukkan informasi detail gateway transfer pembayaran untuk pelanggan.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 pt-4 font-semibold text-sm">
            
            {/* Method Name */}
            <div>
              <label className="text-xs uppercase font-extrabold text-black/60 block mb-1">Nama Metode (Contoh: Bank BCA, Bank Mandiri) *</label>
              <input
                type="text"
                required
                value={metodePembayaran}
                onChange={(e) => setMetodePembayaran(e.target.value)}
                placeholder="Bank BCA"
                className="w-full px-3 py-2 bg-[#FAF6EE] border-2 border-black rounded focus:outline-none"
              />
            </div>

            {/* Account Number */}
            <div>
              <label className="text-xs uppercase font-extrabold text-black/60 block mb-1">Nomor Rekening / Gopay No. *</label>
              <input
                type="text"
                required
                value={noRek}
                onChange={(e) => setNoRek(e.target.value)}
                placeholder="123-456-789"
                className="w-full px-3 py-2 bg-[#FAF6EE] border-2 border-black rounded focus:outline-none"
              />
            </div>

            {/* Info bayar / Krmplah bayar */}
            <div>
              <label className="text-xs uppercase font-extrabold text-black/60 block mb-1">Nama Pemilik Rekening / Instansi *</label>
              <input
                type="text"
                required
                value={infoBayar}
                onChange={(e) => setInfoBayar(e.target.value)}
                placeholder="PT eMAKAN Catering Sejahtera"
                className="w-full px-3 py-2 bg-[#FAF6EE] border-2 border-black rounded focus:outline-none"
              />
            </div>

            {/* Logo URL */}
            <div>
              <label className="text-xs uppercase font-extrabold text-black/60 block mb-1">URL Logo Bank/E-Wallet (Opsional)</label>
              <input
                type="text"
                value={logo}
                onChange={(e) => setLogo(e.target.value)}
                placeholder="https://example.com/bca-logo.png"
                className="w-full px-3 py-2 bg-[#FAF6EE] border-2 border-black rounded focus:outline-none"
              />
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
                {submitting ? "Menyimpan..." : "Simpan Metode"}
              </button>
            </DialogFooter>

          </form>
        </DialogContent>
      </Dialog>

    </div>
  )
}
