"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase-client"
import { Package, Users, ClipboardList, Wallet, Clock, CheckCircle2, ChevronRight, Loader2, ArrowRight } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"

type Order = {
  id: number
  total_bayar: number
  status_pesan: "Menunggu Konfirmasi" | "Sedang Diproses" | "Menunggu Kurir"
  created_at: string
  pelanggans: {
    name_pelanggan: string
  } | null
  pengirimans: {
    status_kirim: string | null
  }[]
}

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    pendingConfirm: 0,
    activeDeliveries: 0
  })
  const [recentOrders, setRecentOrders] = useState<Order[]>([])
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null)
  
  const supabase = createClient()

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    setLoading(true)
    try {
      // 1. Fetch all orders
      const { data: orders, error: ordersError } = await supabase
        .from("pemesanans")
        .select(`
          id,
          total_bayar,
          status_pesan,
          created_at,
          pelanggans (
            name_pelanggan
          ),
          pengirimans (
            status_kirim
          )
        `)
        .order("created_at", { ascending: false })

      if (ordersError) throw ordersError

      if (orders) {
        // Calculate stats
        const totalOrd = orders.length
        let totalRev = 0
        let pendConfirm = 0
        let actDel = 0

        orders.forEach((o) => {
          // Revenue from orders that are confirmed or processing or shipping
          if (o.status_pesan !== "Menunggu Konfirmasi") {
            totalRev += o.total_bayar || 0
          }
          if (o.status_pesan === "Menunggu Konfirmasi") {
            pendConfirm++
          }
          if (o.pengirimans?.[0]?.status_kirim === "Sedang Dikirim") {
            actDel++
          }
        })

        setStats({
          totalOrders: totalOrd,
          totalRevenue: totalRev,
          pendingConfirm: pendConfirm,
          activeDeliveries: actDel
        })

        // Slice top 5 recent orders
        setRecentOrders(orders.slice(0, 5) as unknown as Order[])
      }

    } catch (err) {
      console.error(err)
      toast.error("Gagal memuat data dashboard")
    } finally {
      setLoading(false)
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
      await loadDashboardData()
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || "Gagal mengupdate status pesanan")
    } finally {
      setActionLoadingId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center space-y-3">
          <Loader2 className="w-10 h-10 animate-spin text-[#C8796B] mx-auto" />
          <p className="font-bold text-gray-500">Memuat data dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-display uppercase tracking-tight text-black">ADMIN DASHBOARD</h1>
        <p className="text-gray-500 mt-1 font-semibold">Tinjauan cepat operasional katering eMAKAN hari ini.</p>
      </div>

      {/* Stats Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Total Orders Card */}
        <div className="comic-card p-5 bg-white flex items-center justify-between rotate-[-0.5deg]">
          <div className="space-y-1">
            <div className="text-xs uppercase font-extrabold text-black/50">Total Pesanan</div>
            <div className="font-display text-3xl">{stats.totalOrders}</div>
          </div>
          <div className="p-3 bg-yellow-100 border-2 border-black rounded-lg text-yellow-600 shadow-comic-sm">
            <ClipboardList className="w-6 h-6" />
          </div>
        </div>

        {/* Total Revenue Card */}
        <div className="comic-card p-5 bg-white flex items-center justify-between rotate-[0.5deg]">
          <div className="space-y-1">
            <div className="text-xs uppercase font-extrabold text-black/50">Estimasi Omzet</div>
            <div className="font-display text-2xl text-[#2D5A4A]">Rp {stats.totalRevenue.toLocaleString("id-ID")}</div>
          </div>
          <div className="p-3 bg-green-100 border-2 border-black rounded-lg text-[#2D5A4A] shadow-comic-sm">
            <Wallet className="w-6 h-6" />
          </div>
        </div>

        {/* Pending Approval Card */}
        <div className="comic-card p-5 bg-white flex items-center justify-between rotate-[-0.5deg]">
          <div className="space-y-1">
            <div className="text-xs uppercase font-extrabold text-black/50">Perlu Verifikasi</div>
            <div className="font-display text-3xl text-red-500">{stats.pendingConfirm}</div>
          </div>
          <div className="p-3 bg-red-100 border-2 border-black rounded-lg text-red-500 shadow-comic-sm">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* Active Deliveries Card */}
        <div className="comic-card p-5 bg-white flex items-center justify-between rotate-[0.5deg]">
          <div className="space-y-1">
            <div className="text-xs uppercase font-extrabold text-black/50">Pengiriman Aktif</div>
            <div className="font-display text-3xl text-indigo-500">{stats.activeDeliveries}</div>
          </div>
          <div className="p-3 bg-indigo-100 border-2 border-black rounded-lg text-indigo-500 shadow-comic-sm">
            <Package className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recent Orders Panel */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl uppercase text-black">PESANAN TERBARU</h3>
            <Link href="/admin/pesanan" className="text-xs font-bold uppercase hover:text-red-500 flex items-center gap-1">
              Semua Pesanan <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="comic-card bg-white divide-y-2 divide-black/5 overflow-hidden">
            {recentOrders.length === 0 ? (
              <div className="p-12 text-center text-gray-500 font-bold text-sm">
                Belum ada pesanan masuk.
              </div>
            ) : (
              recentOrders.map((order) => {
                const pengiriman = order.pengirimans?.[0]
                const dateStr = new Date(order.created_at).toLocaleDateString("id-ID", {
                  day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"
                })

                return (
                  <div key={order.id} className="p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold">#ORD-{order.id}</span>
                        <span className="text-xs font-medium text-gray-500">{dateStr}</span>
                      </div>
                      <div className="text-sm font-bold text-black/80">{order.pelanggans?.name_pelanggan || "Pelanggan"}</div>
                      <div className="text-xs font-extrabold text-[#2D5A4A] mt-1">Rp {order.total_bayar.toLocaleString("id-ID")}</div>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Status label */}
                      <span className={`px-2.5 py-1 text-[10px] uppercase font-bold border border-black rounded ${
                        pengiriman?.status_kirim === "Tiba Ditujukan" ? "bg-green-100 text-green-700" :
                        pengiriman?.status_kirim === "Sedang Dikirim" ? "bg-indigo-100 text-indigo-700" :
                        order.status_pesan === "Menunggu Kurir" ? "bg-orange-100 text-orange-700" :
                        order.status_pesan === "Sedang Diproses" ? "bg-sky-100 text-sky-700" :
                        "bg-yellow-100 text-yellow-700"
                      }`}>
                        {pengiriman?.status_kirim || order.status_pesan}
                      </span>

                      {/* Quick Action Button */}
                      {order.status_pesan === "Menunggu Konfirmasi" && (
                        <button
                          onClick={() => handleUpdateStatus(order.id, "Sedang Diproses")}
                          disabled={actionLoadingId === order.id}
                          className="comic-btn-primary px-3 py-1 text-[10px] border border-black hover:scale-102 flex items-center gap-1 font-bold"
                        >
                          {actionLoadingId === order.id ? <Loader2 className="w-3 h-3 animate-spin" /> : "Verifikasi Bayar"}
                        </button>
                      )}

                      {order.status_pesan === "Sedang Diproses" && (
                        <button
                          onClick={() => handleUpdateStatus(order.id, "Menunggu Kurir")}
                          disabled={actionLoadingId === order.id}
                          className="comic-btn bg-sky-400 hover:bg-sky-300 px-3 py-1 text-[10px] border border-black hover:scale-102 flex items-center gap-1 font-bold text-black"
                        >
                          {actionLoadingId === order.id ? <Loader2 className="w-3 h-3 animate-spin" /> : "Masak Selesai"}
                        </button>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Shortcut Action Panels */}
        <div className="space-y-6">
          <h3 className="font-display text-xl uppercase text-black">MENU PENGELOLAAN</h3>
          
          <div className="space-y-4">
            
            {/* Manage Packages shortcut */}
            <div className="comic-card p-5 bg-yellow-100/50 rotate-[-1deg] space-y-3">
              <h4 className="font-display text-lg">KELOLA PAKET MENU</h4>
              <p className="text-xs font-semibold text-black/60">Tambah paket catering baru, ganti harga, edit deskripsi, dan upload foto hidangan.</p>
              <Link 
                href="/admin/paket" 
                className="comic-btn-primary px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5"
              >
                Atur Menu
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Manage Payment shortcut */}
            <div className="comic-card p-5 bg-sky-100/50 rotate-[1deg] space-y-3">
              <h4 className="font-display text-lg">METODE PEMBAYARAN</h4>
              <p className="text-xs font-semibold text-black/60">Tambahkan rekening Bank Mandiri, BCA, E-Wallet, Logo, dan petunjuk transfer untuk pelanggan.</p>
              <Link 
                href="/admin/pembayaran" 
                className="comic-btn-secondary px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5"
              >
                Atur Rekening
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

          </div>
        </div>

      </div>
    </div>
  )
}