"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase-client"
import { ClipboardList, User, Truck, Clock, AlertCircle, Calendar, CheckCircle2, ChevronRight, X, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog"

type Order = {
  id: number
  total_bayar: number
  status_pesan: "Menunggu Konfirmasi" | "Sedang Diproses" | "Menunggu Kurir"
  created_at: string
  pelanggans: {
    name_pelanggan: string
    telepon: string | null
    alamat1: string | null
    alamat2: string | null
    alamat3: string | null
  } | null
  jenis_pembayarans: {
    metode_pembayaran: string
  } | null
  pengirimans: {
    id: number
    status_kirim: "Sedang Dikirim" | "Tiba Ditujukan" | null
    tgl_kirim: string | null
    users: {
      name: string
    } | null
  }[]
}

type Courier = {
  id: number
  name: string
  email: string
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>("Semua")
  
  // Courier Modal States
  const [assignModalOpen, setAssignModalOpen] = useState(false)
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null)
  const [couriers, setCouriers] = useState<Courier[]>([])
  const [selectedCourierId, setSelectedCourierId] = useState<number | null>(null)
  const [deliveryDateTime, setDeliveryDateTime] = useState("")
  const [assigning, setAssigning] = useState(false)
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null)

  const supabase = createClient()

  useEffect(() => {
    loadOrders()
  }, [])

  const loadOrders = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from("pemesanans")
        .select(`
          id,
          total_bayar,
          status_pesan,
          created_at,
          pelanggans (
            name_pelanggan,
            telepon,
            alamat1,
            alamat2,
            alamat3
          ),
          jenis_pembayarans (
            metode_pembayaran
          ),
          pengirimans (
            id,
            status_kirim,
            tgl_kirim,
            users (
              name
            )
          )
        `)
        .order("created_at", { ascending: false })

      if (error) throw error
      if (data) {
        setOrders(data as unknown as Order[])
      }
    } catch (err) {
      console.error(err)
      toast.error("Gagal memuat daftar pesanan")
    } finally {
      setLoading(false)
    }
  }

  const loadCouriersList = async () => {
    try {
      const { data, error } = await supabase
        .from("users")
        .select("id, name, email")
        .eq("level", "kurir")

      if (error) throw error
      if (data) {
        setCouriers(data as Courier[])
        if (data.length > 0) {
          setSelectedCourierId(data[0].id)
        }
      }
    } catch (err) {
      console.error(err)
      toast.error("Gagal memuat daftar kurir")
    }
  }

  const handleOpenAssignModal = (orderId: number) => {
    setSelectedOrderId(orderId)
    setDeliveryDateTime("")
    loadCouriersList()
    setAssignModalOpen(true)
  }

  const handleAssignCourierSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedOrderId || !selectedCourierId || !deliveryDateTime) return

    setAssigning(true)

    try {
      // 1. Check if delivery row exists
      const { data: existingDel } = await supabase
        .from("pengirimans")
        .select("id")
        .eq("id_pesan", selectedOrderId)
        .maybeSingle()

      if (existingDel) {
        // Update existing row
        const { error } = await supabase
          .from("pengirimans")
          .update({
            id_user: selectedCourierId,
            tgl_kirim: deliveryDateTime,
            status_kirim: "Sedang Dikirim",
            updated_at: new Date().toISOString()
          })
          .eq("id_pesan", selectedOrderId)

        if (error) throw error
      } else {
        // Insert new row
        const { error } = await supabase
          .from("pengirimans")
          .insert({
            id_pesan: selectedOrderId,
            id_user: selectedCourierId,
            tgl_kirim: deliveryDateTime,
            status_kirim: "Sedang Dikirim",
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })

        if (error) throw error
      }

      // 2. We can also make sure status_pesan is updated to "Sedang Dikirim" when courier is assigned
      await supabase
        .from("pemesanans")
        .update({ status_pesan: "Sedang Dikirim" as any })
        .eq("id", selectedOrderId)

      toast.success(`Kurir berhasil ditugaskan untuk order #${selectedOrderId}`)
      setAssignModalOpen(false)
      loadOrders()
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || "Gagal menugaskan kurir")
    } finally {
      setAssigning(false)
    }
  }

  const handleUpdateStatus = async (orderId: number, nextStatus: "Sedang Diproses" | "Menunggu Kurir") => {
    setActionLoadingId(orderId)
    try {
      const { error } = await supabase
        .from("pemesanans")
        .update({ 
          status_pesan: nextStatus,
          updated_at: new Date().toISOString()
        })
        .eq("id", orderId)

      if (error) throw error
      
      toast.success(`Pesanan #${orderId} berhasil diupdate ke status: ${nextStatus}`)
      loadOrders()
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || "Gagal mengupdate status pesanan")
    } finally {
      setActionLoadingId(null)
    }
  }

  const filteredOrders = orders.filter((o) => {
    if (statusFilter === "Semua") return true
    const pengiriman = o.pengirimans?.[0]
    if (statusFilter === "Selesai") return pengiriman?.status_kirim === "Tiba Ditujukan"
    if (statusFilter === "Dikirim") return pengiriman?.status_kirim === "Sedang Dikirim"
    return o.status_pesan === statusFilter
  })

  const getStatusLabel = (status: string, pengirimanStatus?: string | null) => {
    if (status === "Selesai Terkirim" || pengirimanStatus === "Tiba Ditujukan") return "Selesai Terkirim"
    if (status === "Sedang Dikirim" || pengirimanStatus === "Sedang Dikirim") return "Sedang Dikirim"
    if (status === "Menunggu Kurir") return "Menunggu Kurir"
    if (status === "Sedang Diproses") return "Diproses Dapur"
    return "Menunggu Verifikasi"
  }


  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-display uppercase tracking-tight text-black">Kelola Pesanan</h1>
        <p className="text-gray-500 mt-1 font-semibold">Tinjau seluruh riwayat pesanan pelanggan dan tugaskan kurir pengiriman.</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {["Semua", "Menunggu Konfirmasi", "Sedang Diproses", "Menunggu Kurir", "Dikirim", "Selesai"].map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-2 border-2 border-black rounded-lg text-xs font-bold uppercase transition-all shadow-comic-sm ${
              statusFilter === status 
                ? "bg-[#FED766] text-black translate-y-[-1px]" 
                : "bg-white text-black hover:bg-yellow-50"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Orders Table */}
      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="w-12 h-12 mx-auto text-gray-400 animate-spin" />
          <p className="text-gray-500 mt-2 font-bold">Memuat daftar pesanan...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white rounded-xl border-3 border-black p-12 text-center shadow-comic">
          <ClipboardList className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-display mb-2">TIDAK ADA DATA</h3>
          <p className="text-gray-500 mb-4">Belum ada pesanan dengan filter status ini.</p>
        </div>
      ) : (
        <div className="comic-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-semibold">
              <thead className="bg-[#FAF6EE] border-b-3 border-black text-xs font-extrabold uppercase tracking-wider text-black">
                <tr>
                  <th className="px-6 py-4 text-left border-r-2 border-black">Order ID</th>
                  <th className="px-6 py-4 text-left border-r-2 border-black">Pelanggan & Alamat</th>
                  <th className="px-6 py-4 text-left border-r-2 border-black">Pembayaran</th>
                  <th className="px-6 py-4 text-left border-r-2 border-black">Jadwal Kirim</th>
                  <th className="px-6 py-4 text-left border-r-2 border-black">Status</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-black/10">
                {filteredOrders.map((order) => {
                  const pengiriman = order.pengirimans?.[0]
                  const hasCourier = !!pengiriman?.users
                  
                  return (
                    <tr key={order.id} className="hover:bg-yellow-50/20">
                      <td className="px-6 py-4 border-r-2 border-black/10 font-bold">
                        #{order.id}
                      </td>
                      
                      <td className="px-6 py-4 border-r-2 border-black/10 max-w-xs">
                        <div className="font-bold">{order.pelanggans?.name_pelanggan || "Customer"}</div>
                        {order.pelanggans?.telepon && <div className="text-xs text-black/50">{order.pelanggans.telepon}</div>}
                        <div className="text-xs text-black/60 truncate mt-0.5">
                          {order.pelanggans?.alamat1}, {order.pelanggans?.alamat2}
                        </div>
                      </td>

                      <td className="px-6 py-4 border-r-2 border-black/10">
                        <div className="font-bold text-[#2D5A4A]">Rp {order.total_bayar.toLocaleString("id-ID")}</div>
                        <div className="text-[10px] text-black/50 font-bold uppercase">{order.jenis_pembayarans?.metode_pembayaran}</div>
                      </td>

                      <td className="px-6 py-4 border-r-2 border-black/10 text-xs">
                        {pengiriman?.tgl_kirim ? (
                          <div className="space-y-0.5">
                            <div className="font-bold flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{new Date(pengiriman.tgl_kirim).toLocaleDateString("id-ID")}</span>
                            </div>
                            <div className="text-black/60 flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              <span>{new Date(pengiriman.tgl_kirim).toLocaleTimeString("id-ID", {hour: "2-digit", minute:"2-digit"})}</span>
                            </div>
                          </div>
                        ) : (
                          <span className="text-black/40">Belum dijadwalkan</span>
                        )}
                      </td>

                      <td className="px-6 py-4 border-r-2 border-black/10">
                        <span className={`px-2.5 py-1 text-[10px] uppercase font-bold border border-black rounded ${
                          pengiriman?.status_kirim === "Tiba Ditujukan" ? "bg-green-100 text-green-700" :
                          pengiriman?.status_kirim === "Sedang Dikirim" ? "bg-indigo-100 text-indigo-700" :
                          order.status_pesan === "Menunggu Kurir" ? "bg-orange-100 text-orange-700" :
                          order.status_pesan === "Sedang Diproses" ? "bg-sky-100 text-sky-700" :
                          "bg-yellow-100 text-yellow-700"
                        }`}>
                          {getStatusLabel(order.status_pesan, pengiriman?.status_kirim)}
                        </span>
                        
                        {/* Courier display name */}
                        {pengiriman?.users && (
                          <div className="text-[10px] font-bold text-indigo-600 mt-1 flex items-center gap-0.5">
                            <Truck className="w-3 h-3" />
                            <span>{pengiriman.users.name}</span>
                          </div>
                        )}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          
                          {/* Confirm payment */}
                          {order.status_pesan === "Menunggu Konfirmasi" && (
                            <button
                              onClick={() => handleUpdateStatus(order.id, "Sedang Diproses")}
                              disabled={actionLoadingId === order.id}
                              className="comic-btn-primary px-3 py-1.5 text-xs font-bold"
                            >
                              Verifikasi Bayar
                            </button>
                          )}

                          {/* Complete Cooking */}
                          {order.status_pesan === "Sedang Diproses" && (
                            <button
                              onClick={() => handleUpdateStatus(order.id, "Menunggu Kurir")}
                              disabled={actionLoadingId === order.id}
                              className="comic-btn bg-sky-400 hover:bg-sky-300 border-2 border-black px-3 py-1.5 text-xs text-black font-bold"
                            >
                              Masak Selesai
                            </button>
                          )}

                          {/* Assign Courier */}
                          {order.status_pesan === "Menunggu Kurir" && (
                            <button
                              onClick={() => handleOpenAssignModal(order.id)}
                              className="comic-btn bg-indigo-500 hover:bg-indigo-400 border-2 border-black px-3 py-1.5 text-xs text-white font-bold"
                            >
                              {hasCourier ? "Ubah Kurir" : "Tugaskan Kurir"}
                            </button>
                          )}

                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Courier Assign Dialog */}
      <Dialog open={assignModalOpen} onOpenChange={setAssignModalOpen}>
        <DialogContent className="max-w-md bg-white border-4 border-black rounded-2xl shadow-comic p-6">
          <DialogHeader className="border-b-2 border-black pb-3">
            <DialogTitle className="font-display text-2xl uppercase flex items-center gap-2">
              <Truck className="w-6 h-6 text-indigo-500" />
              TUGASKAN KURIR
            </DialogTitle>
            <DialogDescription className="font-semibold text-gray-500 text-xs">
              Pilih staff kurir dan jadwalkan tanggal jam pengiriman untuk Order #{selectedOrderId}.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAssignCourierSubmit} className="space-y-4 pt-4 font-semibold text-sm">
            
            {/* Courier Selection */}
            <div>
              <label className="text-xs uppercase font-extrabold text-black/60 block mb-1">Pilih Kurir *</label>
              {couriers.length === 0 ? (
                <div className="p-3 border-2 border-dashed border-gray-300 rounded text-center text-xs text-black/50">
                  Tidak ada staff ber-role kurir terdaftar.
                </div>
              ) : (
                <select
                  required
                  value={selectedCourierId || ""}
                  onChange={(e) => setSelectedCourierId(parseInt(e.target.value))}
                  className="w-full px-3 py-2 bg-[#FAF6EE] border-2 border-black rounded focus:outline-none"
                >
                  {couriers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.email})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Datetime Selection */}
            <div>
              <label className="text-xs uppercase font-extrabold text-black/60 block mb-1">Jadwal Pengiriman (Tanggal & Jam) *</label>
              <input
                type="datetime-local"
                required
                value={deliveryDateTime}
                onChange={(e) => setDeliveryDateTime(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF6EE] border-2 border-black rounded focus:outline-none"
              />
            </div>

            <DialogFooter className="border-t-2 border-black pt-4 gap-2">
              <button
                type="button"
                onClick={() => setAssignModalOpen(false)}
                className="comic-btn-outline px-4 py-2 text-xs font-bold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={assigning || couriers.length === 0}
                className="comic-btn bg-[#FED766] text-black hover:bg-[#ffe394] px-5 py-2 text-xs font-bold border-2 border-black"
              >
                {assigning ? "Menugaskan..." : "Simpan Tugas"}
              </button>
            </DialogFooter>

          </form>
        </DialogContent>
      </Dialog>

    </div>
  )
}
