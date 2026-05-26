"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase-client"
import { Truck, MapPin, Phone, Calendar, Clock, Upload, CheckCircle, X, Loader2, LogOut } from "lucide-react"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog"

type Delivery = {
  id: number
  id_pesan: number
  status_kirim: "Sedang Dikirim" | "Tiba Ditujukan"
  tgl_kirim: string
  tgl_tiba: string | null
  bukti_foto: string | null
  pemesanans: {
    total_bayar: number
    status_pesan: string
    pelanggans: {
      name_pelanggan: string
      telepon: string | null
      alamat1: string | null
      alamat2: string | null
      alamat3: string | null
    } | null
    detail_pemesanans: {
      pakets: {
        nama_paket: string
      } | null
    }[]
  } | null
}

export default function CourierDashboard() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([])
  const [loading, setLoading] = useState(true)
  const [courierName, setCourierName] = useState("")
  const [courierId, setCourierId] = useState<number | null>(null)
  
  // Complete Delivery Modal States
  const [completeModalOpen, setCompleteModalOpen] = useState(false)
  const [selectedDeliveryId, setSelectedDeliveryId] = useState<number | null>(null)
  const [buktiFoto, setBuktiFoto] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [completing, setCompleting] = useState(false)

  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    loadCourierDeliveries()
  }, [])

  const loadCourierDeliveries = async () => {
    setLoading(true)
    try {
      const { data: sessionData } = await supabase.auth.getSession()
      const email = sessionData?.session?.user?.email
      
      if (!email) {
        router.push("/login")
        return
      }

      // 1. Get Courier Info
      const { data: courier, error: courierError } = await supabase
        .from("users")
        .select("id, name, level")
        .eq("email", email)
        .single()

      if (courierError || !courier || courier.level !== "kurir") {
        toast.error("Akses ditolak! Halaman ini hanya untuk Kurir.")
        router.push("/login")
        return
      }
      setCourierName(courier.name)
      setCourierId(courier.id)

      // 2. Fetch Active Deliveries (Sedang Dikirim)
      const { data, error } = await supabase
        .from("pengirimans")
        .select(`
          id,
          id_pesan,
          status_kirim,
          tgl_kirim,
          tgl_tiba,
          bukti_foto,
          pemesanans (
            total_bayar,
            status_pesan,
            pelanggans (
              name_pelanggan,
              telepon,
              alamat1,
              alamat2,
              alamat3
            ),
            detail_pemesanans (
              pakets (
                nama_paket
              )
            )
          )
        `)
        .eq("id_user", courier.id)
        .eq("status_kirim", "Sedang Dikirim")
        .order("tgl_kirim", { ascending: true })

      if (error) throw error
      if (data) {
        setDeliveries(data as unknown as Delivery[])
      }

    } catch (err) {
      console.error(err)
      toast.error("Gagal memuat tugas pengiriman")
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)

    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
      const filePath = `deliveries/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('paket-fotos') // reuse existing bucket
        .upload(filePath, file)

      if (uploadError) throw uploadError

      const { data } = supabase.storage
        .from('paket-fotos')
        .getPublicUrl(filePath)

      setBuktiFoto(data.publicUrl)
      toast.success("Foto bukti pengantaran berhasil diupload")
    } catch (error) {
      console.error("Error uploading foto:", error)
      toast.error("Gagal mengupload foto")
    } finally {
      setUploading(false)
    }
  }

  const handleOpenCompleteModal = (deliveryId: number) => {
    setSelectedDeliveryId(deliveryId)
    setBuktiFoto(null)
    setCompleteModalOpen(true)
  }

  const handleCompleteSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedDeliveryId) return
 
    if (!buktiFoto) {
      toast.error("Harap upload foto bukti penerimaan barang!")
      return
    }
 
    setCompleting(true)
 
    try {
      const nowStr = new Date().toISOString()
      
      // Get the delivery to find the id_pesan first
      const { data: delItem, error: fetchErr } = await supabase
        .from("pengirimans")
        .select("id_pesan")
        .eq("id", selectedDeliveryId)
        .single()

      if (fetchErr) throw fetchErr
      if (!delItem || !delItem.id_pesan) throw new Error("Order terkait tidak ditemukan")

      // 1. Update pengirimans status
      const { error: errorDel } = await supabase
        .from("pengirimans")
        .update({
          status_kirim: "Tiba Ditujukan",
          bukti_foto: buktiFoto,
          tgl_tiba: nowStr,
          updated_at: nowStr
        })
        .eq("id", selectedDeliveryId)
 
      if (errorDel) throw errorDel

      // 2. Update pemesanans status to Selesai Terkirim
      const { error: errorOrder } = await supabase
        .from("pemesanans")
        .update({
          status_pesan: "Selesai Terkirim" as any,
          updated_at: nowStr
        })
        .eq("id", delItem.id_pesan)
 
      if (errorOrder) throw errorOrder
 
      toast.success("Pengiriman diselesaikan dan status pesanan diubah ke Selesai Terkirim!")
      setCompleteModalOpen(false)
      loadCourierDeliveries()
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || "Gagal menyelesaikan pengiriman")
    } finally {
      setCompleting(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/login")
  }

  return (
    <div className="space-y-6 text-black bg-[#FAF6EE] min-h-[90vh] pb-10">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display uppercase tracking-tight">Tugas Pengiriman Kurir</h1>
          <p className="text-gray-500 mt-1 font-semibold">Selamat bertugas, {courierName}. Lakukan pengantaran pesanan tepat waktu!</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/kurir/riwayat"
            className="comic-btn bg-[#85CDFD] hover:bg-sky-400 px-4 py-2 text-xs font-bold border-2 border-black text-black"
          >
            Riwayat Pengiriman
          </Link>
          <button
            onClick={handleLogout}
            className="comic-btn bg-red-100 hover:bg-red-200 text-red-600 border-2 border-black px-4 py-2 text-xs font-bold flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </div>
      </div>

      {/* active deliveries */}
      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="w-12 h-12 mx-auto text-gray-400 animate-spin" />
          <p className="text-gray-500 mt-2 font-bold">Memuat daftar tugas...</p>
        </div>
      ) : deliveries.length === 0 ? (
        <div className="bg-white rounded-xl border-3 border-black p-12 text-center shadow-comic max-w-lg mx-auto py-16">
          <Truck className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="font-display text-2xl mb-2">TIDAK ADA TUGAS</h3>
          <p className="font-semibold text-gray-500 mb-4">Semua pengantaran Anda telah selesai! Santai sejenak sambil menunggu tugas baru.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {deliveries.map((d) => {
            const p = d.pemesanans
            const mainPack = p?.detail_pemesanans?.[0]?.pakets?.nama_paket || "Paket Catering"
            
            return (
              <div key={d.id} className="comic-card p-5 bg-white relative overflow-hidden flex flex-col justify-between hover:rotate-0.5 transition-all">
                <div className="absolute inset-0 bg-halftone pointer-events-none opacity-[0.04]" />
                
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-center justify-between border-b-2 border-black pb-2">
                    <span className="font-display text-lg">ORDER #{d.id_pesan}</span>
                    <span className="px-2 py-0.5 border border-black bg-indigo-100 text-indigo-700 text-[10px] font-extrabold uppercase rounded">
                      DIKIRIM
                    </span>
                  </div>

                  {/* Details */}
                  <div className="space-y-3 font-semibold text-xs text-black/85">
                    
                    {/* Item */}
                    <div>
                      <span className="text-[10px] uppercase font-bold text-black/40 block">Paket Katering</span>
                      <span className="text-sm font-bold uppercase">{mainPack}</span>
                      {p?.detail_pemesanans && p.detail_pemesanans.length > 1 && (
                        <span className="text-xs text-black/50 ml-1">+{p.detail_pemesanans.length - 1} Item</span>
                      )}
                    </div>

                    {/* Customer */}
                    <div>
                      <span className="text-[10px] uppercase font-bold text-black/40 block">Nama Pelanggan</span>
                      <span className="text-sm font-bold">{p?.pelanggans?.name_pelanggan}</span>
                      {p?.pelanggans?.telepon && (
                        <a href={`tel:${p.pelanggans.telepon}`} className="text-red-500 flex items-center gap-1 mt-0.5">
                          <Phone className="w-3.5 h-3.5" />
                          <span>{p.pelanggans.telepon}</span>
                        </a>
                      )}
                    </div>

                    {/* Address */}
                    <div>
                      <span className="text-[10px] uppercase font-bold text-black/40 block">Alamat Pengantaran</span>
                      <p className="text-sm leading-relaxed mt-0.5 bg-yellow-50 p-2.5 border border-black/10 rounded">
                        <MapPin className="w-4 h-4 text-red-500 inline mr-1 shrink-0" />
                        {p?.pelanggans?.alamat1}, {p?.pelanggans?.alamat2}, {p?.pelanggans?.alamat3}
                      </p>
                    </div>

                    {/* Datetime target */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-black/40 block">Tanggal Antar</span>
                        <span className="font-bold flex items-center gap-1 mt-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(d.tgl_kirim).toLocaleDateString("id-ID")}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-black/40 block">Jam Target Tiba</span>
                        <span className="font-bold flex items-center gap-1 mt-1">
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(d.tgl_kirim).toLocaleTimeString("id-ID", {hour:"2-digit", minute:"2-digit"})}
                        </span>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Complete Button */}
                <div className="border-t border-black/10 pt-4 mt-4">
                  <button
                    onClick={() => handleOpenCompleteModal(d.id)}
                    className="w-full comic-btn bg-green-500 text-white hover:bg-green-600 py-2.5 text-xs font-bold border-2 border-black flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle className="w-4 h-4" />
                    SELESAIKAN PENGIRIMAN
                  </button>
                </div>

              </div>
            )
          })}
        </div>
      )}

      {/* Complete Delivery dialog modal */}
      <Dialog open={completeModalOpen} onOpenChange={setCompleteModalOpen}>
        <DialogContent className="max-w-md bg-white border-4 border-black rounded-2xl shadow-comic p-6">
          <DialogHeader className="border-b-2 border-black pb-3">
            <DialogTitle className="font-display text-2xl uppercase flex items-center gap-2">
              <CheckCircle className="w-6 h-6 text-green-500" />
              KONFIRMASI SELESAI
            </DialogTitle>
            <DialogDescription className="font-semibold text-gray-500 text-xs">
              Upload foto bukti serah terima catering di lokasi pengantaran untuk menyelesaikan tugas ini.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCompleteSubmit} className="space-y-4 pt-4 font-semibold text-sm">
            
            {/* Foto Upload block */}
            <div className="space-y-2">
              <label className="text-xs uppercase font-extrabold text-black/60 block mb-1">Foto Bukti Penerimaan *</label>
              
              <div className="border-2 border-dashed border-black/20 rounded-lg p-6 bg-yellow-50/50 text-center relative overflow-hidden h-48 flex flex-col justify-center items-center">
                {buktiFoto ? (
                  <>
                    <img src={buktiFoto} alt="Bukti Foto" className="absolute inset-0 w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setBuktiFoto(null)}
                      className="absolute top-2 right-2 p-1 bg-red-500 rounded-full text-white hover:bg-red-600 shadow-md"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <div className="space-y-2">
                    <Upload className="w-10 h-10 mx-auto text-black/40" />
                    <div className="text-xs font-bold text-black/60">Upload Foto (PNG/JPG max 5MB)</div>
                  </div>
                )}
                
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  disabled={uploading || completing}
                />
              </div>
            </div>

            <DialogFooter className="border-t-2 border-black pt-4 gap-2">
              <button
                type="button"
                onClick={() => setCompleteModalOpen(false)}
                className="comic-btn-outline px-4 py-2 text-xs font-bold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={completing || uploading || !buktiFoto}
                className="comic-btn bg-green-500 text-white hover:bg-green-600 px-5 py-2 text-xs font-bold border-2 border-black"
              >
                {completing ? "Menyelesaikan..." : "Selesaikan Tugas"}
              </button>
            </DialogFooter>

          </form>
        </DialogContent>
      </Dialog>

    </div>
  )
}
