"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { createClient } from "@/lib/supabase-client"
import { ChefHat, CreditCard, MapPin, Calendar, Clock, AlertCircle, ShoppingBag } from "lucide-react"
import { toast } from "sonner"

type Paket = {
  id: number
  nama_paket: string
  harga_paket: number
  jumlah_pax: number
}

type Pelanggan = {
  id: number
  name_pelanggan: string
  email: string
  telepon: string | null
  alamat1: string | null
  alamat2: string | null
  alamat3: string | null
}

type DetailPembayaran = {
  id: number
  no_rek: string | null
  logo: string | null
  krmplah_bayar: string | null
}

type MetodeBayar = {
  id: number
  metode_pembayaran: string
  detail_jenis_pembayarans: DetailPembayaran[] | null
}

export default function CheckoutPage() {
  const { id } = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const porsi = parseInt(searchParams.get("porsi") || "0")

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [paket, setPaket] = useState<Paket | null>(null)
  const [pelanggan, setPelanggan] = useState<Pelanggan | null>(null)
  const [metodeBayar, setMetodeBayar] = useState<MetodeBayar[]>([])
  
  // Form States
  const [selectedMetode, setSelectedMetode] = useState<number | null>(null)
  const [alamat1, setAlamat1] = useState("")
  const [alamat2, setAlamat2] = useState("")
  const [alamat3, setAlamat3] = useState("")
  const [tglKirim, setTglKirim] = useState("")
  const [waktuKirim, setWaktuKirim] = useState("")
  
  const supabase = createClient()

  useEffect(() => {
    if (id && porsi > 0) {
      loadCheckoutData()
    } else {
      router.push("/menu")
    }
  }, [id, porsi])

  const loadCheckoutData = async () => {
    try {
      // 1. Get Session & Customer details
      const { data: sessionData } = await supabase.auth.getSession()
      const email = sessionData?.session?.user?.email
      
      if (!email) {
        toast.error("Silakan login terlebih dahulu untuk memesan!")
        router.push(`/login?redirect=/paket/${id}`)
        return
      }

      const { data: pelangganData, error: pelError } = await supabase
        .from("pelanggans")
        .select("*")
        .eq("email", email)
        .single()

      if (pelError || !pelangganData) {
        toast.error("Akun pelanggan tidak ditemukan. Apakah Anda login sebagai staff?")
        router.push("/login")
        return
      }
      setPelanggan(pelangganData)
      setAlamat1(pelangganData.alamat1 || "")
      setAlamat2(pelangganData.alamat2 || "")
      setAlamat3(pelangganData.alamat3 || "")

      // 2. Load Package Details
      const { data: paketData, error: pakError } = await supabase
        .from("pakets")
        .select("id, nama_paket, harga_paket, jumlah_pax")
        .eq("id", Number(id))
        .single()

      if (pakError || !paketData) {
        toast.error("Detail paket tidak ditemukan!")
        router.push("/menu")
        return
      }
      setPaket(paketData)

      // 3. Load Payment Methods
      const { data: bayarData, error: bayarError } = await supabase
        .from("jenis_pembayarans")
        .select("id, metode_pembayaran, detail_jenis_pembayarans(id, no_rek, logo, krmplah_bayar)")

      if (bayarData) {
        // cast to MetodeBayar
        const methods = bayarData as unknown as MetodeBayar[]
        setMetodeBayar(methods)
        if (methods.length > 0) {
          setSelectedMetode(methods[0].id)
        }
      }

    } catch (err) {
      console.error(err)
      toast.error("Terjadi kesalahan saat memuat data checkout")
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!paket || !pelanggan || !selectedMetode) return

    if (!alamat1 || !alamat2 || !alamat3) {
      toast.error("Harap isi alamat pengiriman dengan lengkap!")
      return
    }

    if (!tglKirim || !waktuKirim) {
      toast.error("Harap tentukan tanggal dan waktu pengiriman!")
      return
    }

    setSubmitting(true)

    try {
      const totalBayar = paket.harga_paket * porsi
      const tglKirimFull = `${tglKirim}T${waktuKirim}:00`

      // 1. Insert into pemesanans
      const { data: newOrder, error: orderError } = await supabase
        .from("pemesanans")
        .insert({
          id_pelanggan: pelanggan.id,
          id_jenis_bayar: selectedMetode,
          status_pesan: "Menunggu Konfirmasi",
          total_bayar: totalBayar,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single()

      if (orderError || !newOrder) {
        throw new Error(orderError?.message || "Gagal membuat pesanan")
      }

      // 2. Insert into detail_pemesanans
      const { error: detailError } = await supabase
        .from("detail_pemesanans")
        .insert({
          id_pemesanan: newOrder.id,
          id_paket: paket.id,
          subtotal: totalBayar,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })

      if (detailError) {
        // cleanup order
        await supabase.from("pemesanans").delete().eq("id", newOrder.id)
        throw new Error(detailError.message)
      }

      // 3. Create placeholder delivery row (pengirimans)
      // The admin will assign the actual kurir later. For now, we initialize a row.
      const { error: deliveryError } = await supabase
        .from("pengirimans")
        .insert({
          id_pesan: newOrder.id,
          tgl_kirim: tglKirimFull,
          status_kirim: "Sedang Dikirim", // initial status
          bukti_foto: null
        })

      if (deliveryError) {
        console.error("Warning: Gagal membuat pengiriman awal", deliveryError)
      }

      toast.success("Pesanan berhasil dibuat! Silakan lakukan pembayaran.")
      router.push("/pesanan")
      router.refresh()
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || "Gagal mengirim pesanan")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF6EE] flex items-center justify-center">
        <div className="text-center space-y-4">
          <ChefHat className="w-16 h-16 mx-auto animate-bounce text-[#C8796B]" />
          <p className="font-bold text-lg">Mempersiapkan formulir checkout...</p>
        </div>
      </div>
    )
  }

  const selectedPaymentDetails = metodeBayar.find(m => m.id === selectedMetode)?.detail_jenis_pembayarans?.[0]

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-black pb-20 pt-8 relative">
      <div className="absolute inset-0 bg-halftone pointer-events-none opacity-[0.08]" />

      <div className="container mx-auto max-w-5xl px-4 relative z-10">
        
        {/* Page Header */}
        <div className="mb-10 text-center md:text-left">
          <h1 className="font-display text-4xl uppercase tracking-tight">KONFIRMASI PESANAN</h1>
          <p className="font-semibold text-black/60">Tinjau pesanan Anda dan lengkapi detail pengiriman.</p>
        </div>

        <form onSubmit={handleSubmitOrder} className="grid md:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Form details */}
          <div className="md:col-span-7 space-y-6">
            
            {/* Delivery address panel */}
            <div className="comic-card p-6 bg-white rotate-[-0.5deg]">
              <div className="flex items-center gap-2 pb-4 border-b-2 border-black mb-4">
                <MapPin className="w-6 h-6 text-red-500" />
                <h3 className="font-display text-xl uppercase">ALAMAT PENGIRIMAN</h3>
              </div>

              <div className="space-y-4 font-semibold text-sm">
                <div>
                  <label className="text-xs uppercase font-extrabold text-black/60 block mb-1">Nama Penerima</label>
                  <input
                    type="text"
                    disabled
                    value={pelanggan?.name_pelanggan || ""}
                    className="w-full px-3 py-2 bg-gray-100 border-2 border-black rounded focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase font-extrabold text-black/60 block mb-1">Alamat Utama (Jalan, Gedung, No. Rumah) *</label>
                  <input
                    type="text"
                    required
                    value={alamat1}
                    onChange={(e) => setAlamat1(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF6EE] border-2 border-black rounded focus:outline-none"
                    placeholder="Contoh: Jl. Sudirman No. 45 Blok B"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs uppercase font-extrabold text-black/60 block mb-1">Kelurahan / Kecamatan *</label>
                    <input
                      type="text"
                      required
                      value={alamat2}
                      onChange={(e) => setAlamat2(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF6EE] border-2 border-black rounded focus:outline-none"
                      placeholder="Kelurahan, Kecamatan"
                    />
                  </div>
                  <div>
                    <label className="text-xs uppercase font-extrabold text-black/60 block mb-1">Kota / Kabupaten *</label>
                    <input
                      type="text"
                      required
                      value={alamat3}
                      onChange={(e) => setAlamat3(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF6EE] border-2 border-black rounded focus:outline-none"
                      placeholder="Kota/Kabupaten"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Target Delivery DateTime Panel */}
            <div className="comic-card p-6 bg-white rotate-[0.5deg]">
              <div className="flex items-center gap-2 pb-4 border-b-2 border-black mb-4">
                <Calendar className="w-6 h-6 text-sky-500" />
                <h3 className="font-display text-xl uppercase">JADWAL PENGIRIMAN</h3>
              </div>

              <div className="grid grid-cols-2 gap-4 font-semibold text-sm">
                <div>
                  <label className="text-xs uppercase font-extrabold text-black/60 block mb-1">Tanggal Pengiriman *</label>
                  <input
                    type="date"
                    required
                    value={tglKirim}
                    onChange={(e) => setTglKirim(e.target.value)}
                    min={new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split("T")[0]} // minimum H+1
                    className="w-full px-3 py-2 bg-[#FAF6EE] border-2 border-black rounded focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase font-extrabold text-black/60 block mb-1">Waktu Tiba *</label>
                  <input
                    type="time"
                    required
                    value={waktuKirim}
                    onChange={(e) => setWaktuKirim(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF6EE] border-2 border-black rounded focus:outline-none"
                  />
                </div>
              </div>
              <p className="text-[11px] font-bold text-yellow-600 mt-3 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                <span>Pemesanan catering minimal dilakukan H-1 dari acara Anda.</span>
              </p>
            </div>

            {/* Payment Panel */}
            <div className="comic-card p-6 bg-white rotate-[-0.5deg]">
              <div className="flex items-center gap-2 pb-4 border-b-2 border-black mb-4">
                <CreditCard className="w-6 h-6 text-yellow-500" />
                <h3 className="font-display text-xl uppercase">METODE PEMBAYARAN</h3>
              </div>

              <div className="space-y-4">
                {metodeBayar.length === 0 ? (
                  <div className="p-4 border-2 border-dashed border-gray-300 rounded text-center font-bold text-sm text-black/60">
                    Belum ada metode pembayaran yang dikonfigurasi admin.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {metodeBayar.map((metode) => (
                      <label key={metode.id} className="cursor-pointer">
                        <input
                          type="radio"
                          name="pembayaran"
                          value={metode.id}
                          checked={selectedMetode === metode.id}
                          onChange={() => setSelectedMetode(metode.id)}
                          className="peer sr-only"
                        />
                        <div className="p-3 border-2 border-black rounded-lg text-center font-bold text-xs uppercase bg-[#FAF6EE] peer-checked:bg-yellow-300 peer-checked:shadow-comic-sm hover:bg-yellow-50 transition-all select-none">
                          {metode.metode_pembayaran}
                        </div>
                      </label>
                    ))}
                  </div>
                )}

                {/* Transfer detail guide card */}
                {selectedPaymentDetails && (
                  <div className="border-2 border-black bg-yellow-50 p-4 rounded-lg shadow-comic-sm space-y-2 mt-4 font-semibold text-xs text-black/85">
                    <div className="font-extrabold uppercase text-[10px] text-yellow-700">Petunjuk Pembayaran Transfer:</div>
                    <div className="flex items-center justify-between text-sm py-1 border-b border-black/10">
                      <span>Metode</span>
                      <span className="font-bold uppercase">{metodeBayar.find(m => m.id === selectedMetode)?.metode_pembayaran}</span>
                    </div>
                    {selectedPaymentDetails.no_rek && (
                      <div className="flex justify-between items-center text-sm py-1 border-b border-black/10">
                        <span>Nomor Rekening</span>
                        <span className="font-extrabold text-[#2D5A4A] tracking-wider select-all">{selectedPaymentDetails.no_rek}</span>
                      </div>
                    )}
                    {selectedPaymentDetails.krmplah_bayar && (
                      <div className="flex justify-between items-center text-sm py-1">
                        <span>Tempat/Info Bayar</span>
                        <span className="font-bold">{selectedPaymentDetails.krmplah_bayar}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Right Column: Invoice summary */}
          <div className="md:col-span-5">
            <div className="comic-card p-6 bg-[#FED766] rotate-[0.5deg] space-y-6">
              <div className="flex items-center gap-2 pb-3 border-b-2 border-black">
                <ShoppingBag className="w-5 h-5" />
                <h3 className="font-display text-xl uppercase">RINGKASAN BELANJA</h3>
              </div>

              {/* Package card brief */}
              {paket && (
                <div className="bg-white border-2 border-black rounded-lg p-4 space-y-3 font-semibold text-sm">
                  <div className="font-display text-lg text-black uppercase leading-none border-b-2 border-black pb-2">
                    {paket.nama_paket}
                  </div>
                  <div className="flex justify-between">
                    <span>Harga per Pax</span>
                    <span>Rp {paket.harga_paket.toLocaleString("id-ID")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Jumlah Porsi</span>
                    <span className="font-bold text-red-600">{porsi} Pax</span>
                  </div>
                  <div className="flex justify-between text-xs text-black/60">
                    <span>Porsi Minimum</span>
                    <span>{paket.jumlah_pax} Pax</span>
                  </div>
                </div>
              )}

              {/* Pricing breakdown list */}
              <div className="space-y-2 font-bold text-xs uppercase">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>Rp {(paket ? (paket.harga_paket * porsi) : 0).toLocaleString("id-ID")}</span>
                </div>
                <div className="flex justify-between">
                  <span>Ongkos Kirim</span>
                  <span className="text-[#2D5A4A]">GRATIS</span>
                </div>
                
                <div className="border-t-2 border-black pt-3 flex justify-between items-center font-display text-2xl text-black">
                  <span>TOTAL BAYAR</span>
                  <span className="text-red-600 font-extrabold">Rp {(paket ? (paket.harga_paket * porsi) : 0).toLocaleString("id-ID")}</span>
                </div>
              </div>

              {/* Order submit button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full comic-btn bg-black text-white hover:bg-black/90 py-3.5 flex items-center justify-center gap-2 font-display text-lg tracking-wider disabled:opacity-50 disabled:pointer-events-none"
              >
                {submitting ? "Mengirim Pesanan..." : "KIRIM PESANAN SEKARANG"}
              </button>

            </div>
          </div>

        </form>

      </div>
    </div>
  )
}
