"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase-client"
import { ChefHat, Users, Tag, Utensils, AlertCircle, ArrowRight, ArrowLeft } from "lucide-react"
import Link from "next/link"

type Paket = {
  id: number
  nama_paket: string
  jenis_enum: "Prasmanan" | "Box"
  kategori_enum: "Pernikahan" | "Selamatan" | "Ulang Tahun" | "Studi Tour" | "Rapat"
  jumlah_pax: number
  harga_paket: number
  deskripsi: string | null
  foto1: string | null
  foto2: string | null
  foto3: string | null
}

export default function PaketDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const [paket, setPaket] = useState<Paket | null>(null)
  const [loading, setLoading] = useState(true)
  const [activePhoto, setActivePhoto] = useState<string | null>(null)
  const [porsi, setPorsi] = useState<number>(1)
  const [errorMsg, setErrorMsg] = useState<string>("")
  const supabase = createClient()

  useEffect(() => {
    if (id) {
      fetchPaketDetail()
    }
  }, [id])

  const fetchPaketDetail = async () => {
    try {
      const { data, error } = await supabase
        .from("pakets")
        .select("*")
        .eq("id", Number(id))
        .single()

      if (error) throw error
      if (data) {
        setPaket(data)
        setActivePhoto(data.foto1 || null)
        setPorsi(data.jumlah_pax) // default porsi is minimum pax
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF6EE] flex items-center justify-center">
        <div className="text-center space-y-4">
          <ChefHat className="w-16 h-16 mx-auto animate-bounce text-[#C8796B]" />
          <p className="font-bold text-lg">Memuat detail paket...</p>
        </div>
      </div>
    )
  }

  if (!paket) {
    return (
      <div className="min-h-screen bg-[#FAF6EE] py-20 px-4">
        <div className="comic-card max-w-md mx-auto p-8 text-center bg-white">
          <div className="text-6xl mb-4">😿</div>
          <h2 className="font-display text-2xl mb-2">PAKET TIDAK TEMUKAN</h2>
          <p className="font-semibold text-black/60 mb-6">Paket catering yang Anda cari tidak tersedia di database kami.</p>
          <Link href="/menu" className="comic-btn-primary px-6 py-2.5 text-sm inline-block">Kembali ke Menu</Link>
        </div>
      </div>
    )
  }

  // Calculate pricing
  const pricePerPortion = paket.harga_paket
  const totalHarga = pricePerPortion * porsi

  const handlePorsiChange = (val: number) => {
    setErrorMsg("")
    setPorsi(val)
    if (val < paket.jumlah_pax) {
      setErrorMsg(`Porsi minimal untuk paket ini adalah ${paket.jumlah_pax} pax!`)
    }
  }

  const handleCheckout = () => {
    if (porsi < paket.jumlah_pax) {
      setErrorMsg(`Maaf, porsi minimal adalah ${paket.jumlah_pax} pax.`)
      return
    }
    router.push(`/checkout/${paket.id}?porsi=${porsi}`)
  }

  const images = [paket.foto1, paket.foto2, paket.foto3].filter((img): img is string => !!img)

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-black pb-20 pt-8 relative">
      <div className="absolute inset-0 bg-halftone pointer-events-none opacity-[0.08]" />

      <div className="container mx-auto max-w-6xl px-4 relative z-10">
        
        {/* Back Link */}
        <Link href="/menu" className="inline-flex items-center text-sm font-bold uppercase hover:text-red-500 mb-6">
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Kembali ke Katalog
        </Link>

        {/* Comic Detail Layout Split */}
        <div className="grid md:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Photos styled as Comic Strip Panels */}
          <div className="md:col-span-6 space-y-4">
            
            {/* Main Photo Panel */}
            <div className="comic-card bg-white p-4 rotate-[-1deg]">
              <div className="bg-black text-white text-xs font-bold uppercase py-1 px-3 mb-3 tracking-wider rounded text-center">
                PANEL UTAMA: TAMPILAN LEZAT MENU
              </div>
              <div className="relative aspect-[4/3] bg-yellow-50 border-3 border-black rounded-lg overflow-hidden">
                {activePhoto ? (
                  <img
                    src={activePhoto}
                    alt={paket.nama_paket}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#C8796B] flex items-center justify-center">
                    <ChefHat className="w-24 h-24 text-white/40" />
                  </div>
                )}
                
                {/* Visual Label */}
                <div className="absolute top-2 left-2 bg-red-500 text-white font-bold px-3 py-1 border-2 border-black rounded shadow-comic-sm -rotate-2 uppercase text-xs">
                  YUMMY!
                </div>
              </div>
            </div>

            {/* Thumbnail Gallery (styled as sub-panels) */}
            {images.length > 1 && (
              <div className="grid grid-cols-3 gap-3">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActivePhoto(img)}
                    className={`comic-card bg-white p-1 transition-all ${
                      activePhoto === img ? "border-red-500 scale-102 rotate-1" : "hover:border-black"
                    }`}
                  >
                    <div className="aspect-square rounded border-2 border-black overflow-hidden">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Order Specs & Ordering Logic */}
          <div className="md:col-span-6 space-y-6">
            
            {/* Package Details Box */}
            <div className="comic-card p-6 bg-white rotate-[1deg]">
              <div className="space-y-4">
                
                {/* Badges */}
                <div className="flex gap-2">
                  <span className="bg-sky-400 border-2 border-black font-bold text-xs uppercase px-3 py-1 shadow-comic-sm">
                    {paket.jenis_enum}
                  </span>
                  <span className="bg-yellow-400 border-2 border-black font-bold text-xs uppercase px-3 py-1 shadow-comic-sm">
                    {paket.kategori_enum}
                  </span>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl uppercase leading-none">
                  {paket.nama_paket}
                </h1>

                <div className="border-t-2 border-dashed border-black pt-4">
                  <p className="font-semibold text-black/80 leading-relaxed">
                    {paket.deskripsi || "Hidangan catering eksklusif, dibuat dengan bahan pilihan segar dan higienis. Pilihan tepat untuk merayakan momen berharga Anda."}
                  </p>
                </div>

                {/* Specs Box */}
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="border-2 border-black bg-[#FAF6EE] rounded-lg p-3 text-center shadow-comic-sm">
                    <div className="text-xs uppercase font-extrabold text-black/50">Minimum Order</div>
                    <div className="font-display text-xl mt-1 text-[#2D5A4A]">{paket.jumlah_pax} PAX</div>
                  </div>
                  <div className="border-2 border-black bg-[#FAF6EE] rounded-lg p-3 text-center shadow-comic-sm">
                    <div className="text-xs uppercase font-extrabold text-black/50">Harga / Pax</div>
                    <div className="font-display text-xl mt-1 text-[#2D5A4A]">Rp {paket.harga_paket.toLocaleString("id-ID")}</div>
                  </div>
                </div>

              </div>
            </div>

            {/* Ordering Portion Box */}
            <div className="comic-card p-6 bg-yellow-100/50 -rotate-[1deg]">
              <h3 className="font-display text-2xl uppercase mb-4">ATUR PORSI PESANAN</h3>
              
              <div className="space-y-4">
                {/* Input portions */}
                <div>
                  <label className="text-xs uppercase font-extrabold tracking-wider block mb-2">Jumlah Porsi (Pax)</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      value={porsi}
                      onChange={(e) => handlePorsiChange(parseInt(e.target.value) || 0)}
                      className="w-full px-4 py-2 border-3 border-black rounded-lg font-bold text-center text-lg focus:outline-none"
                    />
                  </div>
                  {errorMsg && (
                    <div className="mt-2 text-xs font-bold text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}
                </div>

                {/* Pricing Summary */}
                <div className="bg-white border-3 border-black p-4 rounded-lg shadow-comic-sm space-y-2">
                  <div className="flex justify-between font-bold text-xs uppercase text-black/60">
                    <span>Harga Satuan</span>
                    <span>Rp {pricePerPortion.toLocaleString("id-ID")}</span>
                  </div>
                  <div className="flex justify-between font-bold text-xs uppercase text-black/60">
                    <span>Jumlah Porsi</span>
                    <span>{porsi} Pax</span>
                  </div>
                  <div className="border-t-2 border-black pt-2 flex justify-between items-center font-display text-2xl">
                    <span>ESTIMASI TOTAL</span>
                    <span className="text-red-500">Rp {totalHarga.toLocaleString("id-ID")}</span>
                  </div>
                </div>

                {/* Button checkout */}
                <button
                  onClick={handleCheckout}
                  disabled={porsi < paket.jumlah_pax}
                  className="w-full comic-btn-primary py-3.5 flex items-center justify-center gap-2 text-base disabled:opacity-50 disabled:pointer-events-none"
                >
                  Pesan Sekarang
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  )
}
