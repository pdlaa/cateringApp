"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase-client"
import { Truck, MapPin, Calendar, Clock, ImageIcon, ArrowLeft, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import Link from "next/link"

type DeliveryHistory = {
  id: number
  id_pesan: number
  status_kirim: "Tiba Ditujukan"
  tgl_kirim: string
  tgl_tiba: string
  bukti_foto: string | null
  pemesanans: {
    total_bayar: number
    pelanggans: {
      name_pelanggan: string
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

export default function CourierHistoryPage() {
  const [history, setHistory] = useState<DeliveryHistory[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    loadCourierHistory()
  }, [])

  const loadCourierHistory = async () => {
    setLoading(true)
    try {
      const { data: sessionData } = await supabase.auth.getSession()
      const email = sessionData?.session?.user?.email
      
      if (!email) {
        router.push("/login")
        return
      }

      // 1. Get Courier ID
      const { data: courier, error: courierError } = await supabase
        .from("users")
        .select("id, level")
        .eq("email", email)
        .single()

      if (courierError || !courier || courier.level !== "kurir") {
        toast.error("Akses ditolak! Halaman ini hanya untuk Kurir.")
        router.push("/login")
        return
      }

      // 2. Fetch Completed Deliveries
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
            pelanggans (
              name_pelanggan,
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
        .eq("status_kirim", "Tiba Ditujukan")
        .order("tgl_tiba", { ascending: false })

      if (error) throw error
      if (data) {
        setHistory(data as unknown as DeliveryHistory[])
      }

    } catch (err) {
      console.error(err)
      toast.error("Gagal memuat riwayat pengiriman")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 text-black bg-[#FAF6EE] min-h-[90vh] pb-10">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display uppercase tracking-tight">Riwayat Pengiriman</h1>
          <p className="text-gray-500 mt-1 font-semibold">Tinjau seluruh tugas pengantaran catering yang telah Anda selesaikan.</p>
        </div>
        <Link
          href="/kurir"
          className="comic-btn-outline px-4 py-2 text-xs font-bold flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          Tugas Aktif
        </Link>
      </div>

      {/* history list */}
      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="w-12 h-12 mx-auto text-gray-400 animate-spin" />
          <p className="text-gray-500 mt-2 font-bold">Memuat riwayat...</p>
        </div>
      ) : history.length === 0 ? (
        <div className="bg-white rounded-xl border-3 border-black p-12 text-center shadow-comic max-w-lg mx-auto py-16">
          <Truck className="w-16 h-16 mx-auto text-gray-300 mb-4 animate-pulse" />
          <h3 className="font-display text-2xl mb-2">RIWAYAT KOSONG</h3>
          <p className="font-semibold text-gray-500 mb-4">Anda belum menyelesaikan tugas pengiriman apa pun.</p>
        </div>
      ) : (
        <div className="comic-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-semibold">
              <thead className="bg-[#FAF6EE] border-b-3 border-black text-xs font-extrabold uppercase tracking-wider text-black">
                <tr>
                  <th className="px-6 py-4 text-left border-r-2 border-black">Order ID</th>
                  <th className="px-6 py-4 text-left border-r-2 border-black">Penerima & Alamat</th>
                  <th className="px-6 py-4 text-left border-r-2 border-black">Sajian</th>
                  <th className="px-6 py-4 text-left border-r-2 border-black">Waktu Tiba</th>
                  <th className="px-6 py-4 text-center">Bukti Foto</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-black/10 bg-white">
                {history.map((item) => {
                  const p = item.pemesanans
                  const mainPack = p?.detail_pemesanans?.[0]?.pakets?.nama_paket || "Paket Catering"
                  
                  return (
                    <tr key={item.id} className="hover:bg-yellow-50/10">
                      <td className="px-6 py-4 border-r-2 border-black/10 font-bold">
                        #ORD-{item.id_pesan}
                      </td>

                      <td className="px-6 py-4 border-r-2 border-black/10 max-w-xs">
                        <div className="font-bold">{p?.pelanggans?.name_pelanggan}</div>
                        <div className="text-xs text-black/60 leading-relaxed mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-red-500 inline mr-0.5 shrink-0" />
                          {p?.pelanggans?.alamat1}, {p?.pelanggans?.alamat2}
                        </div>
                      </td>

                      <td className="px-6 py-4 border-r-2 border-black/10">
                        <div className="font-bold uppercase">{mainPack}</div>
                        {p?.detail_pemesanans && p.detail_pemesanans.length > 1 && (
                          <div className="text-xs text-black/50">+{p.detail_pemesanans.length - 1} Paket Lainnya</div>
                        )}
                      </td>

                      <td className="px-6 py-4 border-r-2 border-black/10 text-xs">
                        <div className="font-bold flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{new Date(item.tgl_tiba).toLocaleDateString("id-ID")}</span>
                        </div>
                        <div className="text-black/60 flex items-center gap-1 mt-0.5">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{new Date(item.tgl_tiba).toLocaleTimeString("id-ID", {hour: "2-digit", minute:"2-digit"})}</span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-center">
                        {item.bukti_foto ? (
                          <a
                            href={item.bukti_foto}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 bg-yellow-100 border border-black px-2.5 py-1 text-xs rounded hover:bg-yellow-200 transition-colors shadow-comic-sm font-bold"
                          >
                            <ImageIcon className="w-3.5 h-3.5" />
                            LIHAT BUKTI
                          </a>
                        ) : (
                          <span className="text-black/40">Tidak ada foto</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  )
}
