"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase-client"
import { ChefHat, Package, Calendar, Clock, CreditCard, ChevronRight, CheckCircle2 } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

type Order = {
  id: number
  total_bayar: number
  status_pesan: "Menunggu Konfirmasi" | "Sedang Diproses" | "Menunggu Kurir"
  created_at: string
  jenis_pembayarans: {
    metode_pembayaran: string
  } | null
  detail_pemesanans: {
    id: number
    subtotal: number
    pakets: {
      nama_paket: string
      foto1: string | null
    } | null
  }[]
  pengirimans: {
    id: number
    status_kirim: "Sedang Dikirim" | "Tiba Ditujukan" | null
    tgl_kirim: string | null
    tgl_tiba: string | null
  }[]
}

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    loadCustomerOrders()
  }, [])

  const loadCustomerOrders = async () => {
    try {
      const { data: sessionData } = await supabase.auth.getSession()
      const email = sessionData?.session?.user?.email
      
      if (!email) {
        toast.error("Silakan login untuk melihat riwayat pesanan!")
        return
      }

      // 1. Get Pelanggan ID
      const { data: pelanggan, error: pelError } = await supabase
        .from("pelanggans")
        .select("id")
        .eq("email", email)
        .single()

      if (pelError || !pelanggan) {
        setLoading(false)
        return
      }

      // 2. Fetch Orders
      const { data, error } = await supabase
        .from("pemesanans")
        .select(`
          id,
          total_bayar,
          status_pesan,
          created_at,
          jenis_pembayarans (
            metode_pembayaran
          ),
          detail_pemesanans (
            id,
            subtotal,
            pakets (
              nama_paket,
              foto1
            )
          ),
          pengirimans (
            id,
            status_kirim,
            tgl_kirim,
            tgl_tiba
          )
        `)
        .eq("id_pelanggan", pelanggan.id)
        .order("created_at", { ascending: false })

      if (error) throw error
      
      // cast response
      if (data) {
        setOrders(data as unknown as Order[])
      }

    } catch (err) {
      console.error(err)
      toast.error("Gagal memuat riwayat pesanan")
    } finally {
      setLoading(false)
    }
  }

  const getStatusClass = (status: string, pengirimanStatus?: string | null) => {
    if (pengirimanStatus === "Tiba Ditujukan") return "bg-green-500 text-white"
    if (pengirimanStatus === "Sedang Dikirim") return "bg-indigo-500 text-white"
    if (status === "Menunggu Kurir") return "bg-orange-500 text-white"
    if (status === "Sedang Diproses") return "bg-sky-400 text-black"
    return "bg-yellow-400 text-black"
  }

  const getStatusLabel = (status: string, pengirimanStatus?: string | null) => {
    if (pengirimanStatus === "Tiba Ditujukan") return "Selesai (Tiba di Tujuan)"
    if (pengirimanStatus === "Sedang Dikirim") return "Sedang Dikirim Kurir"
    if (status === "Menunggu Kurir") return "Menunggu Penjemputan Kurir"
    if (status === "Sedang Diproses") return "Sedang Diproses Dapur"
    return "Menunggu Konfirmasi Admin"
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF6EE] flex items-center justify-center">
        <div className="text-center space-y-4">
          <ChefHat className="w-16 h-16 mx-auto animate-bounce text-[#C8796B]" />
          <p className="font-bold text-lg">Memuat riwayat belanja...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-black pb-20 pt-8 relative">
      <div className="absolute inset-0 bg-halftone pointer-events-none opacity-[0.08]" />

      <div className="container mx-auto max-w-4xl px-4 relative z-10">
        
        {/* Header */}
        <div className="mb-10 text-center md:text-left">
          <h1 className="font-display text-4xl uppercase tracking-tight">PESANANKU</h1>
          <p className="font-semibold text-black/60">Lacak pengiriman dan riwayat pesanan Anda.</p>
        </div>

        {orders.length === 0 ? (
          <div className="comic-card p-12 text-center bg-white max-w-lg mx-auto py-16">
            <div className="text-7xl mb-4">🛒</div>
            <h3 className="font-display text-3xl mb-2">BELUM ADA PESANAN</h3>
            <p className="font-semibold text-black/60 mb-6">
              Anda belum memesan catering apa pun di eMAKAN. Cari menu catering favorit Anda sekarang!
            </p>
            <Link href="/menu" className="comic-btn-primary px-8 py-3.5 text-sm inline-block">
              Pesan Sekarang
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order, idx) => {
              const mainDetail = order.detail_pemesanans?.[0]
              const paketName = mainDetail?.pakets?.nama_paket || "Paket Catering"
              const fotoUrl = mainDetail?.pakets?.foto1
              const pengiriman = order.pengirimans?.[0]
              const orderDate = new Date(order.created_at).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
              })

              return (
                <div
                  key={order.id}
                  className="comic-card p-5 bg-white hover:-translate-y-0.5 transition-transform"
                >
                  <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between border-b-2 border-black pb-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded border-2 border-black flex items-center justify-center bg-yellow-100 text-black">
                        <Package className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-display text-lg">ORDER #{order.id}</div>
                        <div className="text-xs font-semibold text-black/60 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{orderDate}</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Status Badge */}
                    <div className={`px-3.5 py-1.5 border-2 border-black font-bold text-xs uppercase shadow-comic-sm rounded ${getStatusClass(order.status_pesan, pengiriman?.status_kirim)}`}>
                      {getStatusLabel(order.status_pesan, pengiriman?.status_kirim)}
                    </div>
                  </div>

                  {/* Body Info */}
                  <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between">
                    <div className="flex gap-4">
                      {/* Photo Thumbnail */}
                      <div className="w-16 h-16 border-2 border-black rounded overflow-hidden shrink-0 bg-yellow-50">
                        {fotoUrl ? (
                          <img src={fotoUrl} alt={paketName} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-[#C8796B] flex items-center justify-center">
                            <ChefHat className="w-8 h-8 text-white/50" />
                          </div>
                        )}
                      </div>
                      
                      <div>
                        <h4 className="font-display text-lg leading-tight mb-1">{paketName}</h4>
                        {order.detail_pemesanans.length > 1 && (
                          <p className="text-xs font-bold text-black/50">+{order.detail_pemesanans.length - 1} Paket Lainnya</p>
                        )}
                        <p className="text-xs font-semibold text-black/60 mt-1 flex items-center gap-1">
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Metode: {order.jenis_pembayarans?.metode_pembayaran || "Bank Transfer"}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between md:justify-end gap-4 w-full md:w-auto border-t-2 border-black/5 md:border-0 pt-3 md:pt-0">
                      <div>
                        <div className="text-[10px] uppercase font-bold text-black/50">Total Bayar</div>
                        <div className="font-display text-xl text-[#2D5A4A]">Rp {order.total_bayar.toLocaleString("id-ID")}</div>
                      </div>
                      
                      <Link
                        href={`/pesanan/${order.id}`}
                        className="comic-btn-outline text-xs px-4 py-2 flex items-center justify-center gap-1.5"
                      >
                        Detail & Lacak
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>

                  {/* Simple Progress timeline graphic */}
                  <div className="mt-5 grid grid-cols-4 gap-2 pt-3 border-t border-black/10">
                    {[
                      { step: 1, label: "Verifikasi", active: true },
                      { step: 2, label: "Diproses", active: order.status_pesan !== "Menunggu Konfirmasi" },
                      { step: 3, label: "Dikirim", active: pengiriman?.status_kirim === "Sedang Dikirim" || pengiriman?.status_kirim === "Tiba Ditujukan" },
                      { step: 4, label: "Selesai", active: pengiriman?.status_kirim === "Tiba Ditujukan" }
                    ].map((step) => (
                      <div key={step.step} className="flex flex-col items-center">
                        <div className={`h-2 w-full rounded-full border border-black ${step.active ? "bg-green-500" : "bg-gray-200"}`} />
                        <span className="text-[9px] uppercase font-bold text-black/60 mt-1">{step.label}</span>
                      </div>
                    ))}
                  </div>

                </div>
              )
            })}
          </div>
        )}

      </div>
    </div>
  )
}
