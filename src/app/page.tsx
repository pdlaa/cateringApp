"use client"

import { motion } from "framer-motion"
import { ChefHat, Award, ArrowRight, Utensils, Users, Star, Sparkles, MessageCircle, MapPin, Phone, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase-client"

type Paket = {
  id: number
  nama_paket: string
  jenis_enum: string
  kategori_enum: string
  jumlah_pax: number
  harga_paket: number
  deskripsi: string | null
  foto1: string | null
}

export default function HomePage() {
  const [pakets, setPakets] = useState<Paket[]>([])
  const [loading, setLoading] = useState(true)
  const [activeKategori, setActiveKategori] = useState<string>("Semua")
  const supabase = createClient()

  useEffect(() => {
    fetchPakets()
  }, [])

  const fetchPakets = async () => {
    try {
      const { data, error } = await supabase
        .from("pakets")
        .select("*")
        .order("created_at", { ascending: false })

      if (error) throw error
      setPakets(data || [])
    } catch (error) {
      console.error("Error fetching pakets:", error)
    } finally {
      setLoading(false)
    }
  }

  const kategoris = ["Semua", "Pernikahan", "Selamatan", "Ulang Tahun", "Studi Tour", "Rapat"]

  const filteredPakets = activeKategori === "Semua" 
    ? pakets.slice(0, 6) 
    : pakets.filter(p => p.kategori_enum === activeKategori).slice(0, 6)

  return (
    <div className="relative min-h-screen bg-[#FAF6EE] text-black overflow-x-hidden">
      
      {/* Decorative Halftone Background Overlay */}
      <div className="absolute inset-0 bg-halftone pointer-events-none opacity-[0.08]" />

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center pt-8 pb-16 px-4 border-b-4 border-black bg-yellow-100/50">
        <div className="absolute inset-0 bg-halftone pointer-events-none opacity-[0.06]" />
        
        {/* Floating Comic Badges */}
        <motion.div 
          animate={{ rotate: [-2, 2, -2], y: [0, -5, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-12 right-[10%] hidden md:block bg-red-500 text-white font-display text-2xl px-6 py-3 border-4 border-black shadow-comic rotate-6 z-10"
        >
          MAKANAN LEZAT!
        </motion.div>
        
        <motion.div 
          animate={{ rotate: [4, -4, 4], y: [0, 8, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
          className="absolute bottom-16 left-[5%] hidden md:block bg-sky-400 text-black font-display text-xl px-5 py-2.5 border-4 border-black shadow-comic -rotate-6 z-10"
        >
          100% HIGIENIS!
        </motion.div>

        <div className="container mx-auto max-w-7xl z-10 mt-6">
          <div className="grid md:grid-cols-12 gap-8 items-center">
            
            {/* Left Comic Text Box */}
            <motion.div
              initial={{ opacity: 0, x: -60 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="md:col-span-7 space-y-6"
            >
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 border-3 border-black bg-[#C8796B] text-white font-bold rounded-lg shadow-comic-sm -rotate-1">
                <ChefHat className="w-5 h-5" />
                <span>eMAKAN CATERING ONLINE</span>
              </div>

              {/* Main Slogan with Comic Impact */}
              <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl leading-none tracking-tight">
                RASA <span className="inline-block px-3 py-1 bg-red-500 text-white border-4 border-black shadow-comic rotate-[-2deg] my-1">BOOM!</span>{" "}
                UNTUK MOMEN SPESIAL!
              </h1>

              {/* Description */}
              <p className="text-lg md:text-xl font-medium text-black/80 leading-relaxed border-l-4 border-black pl-4">
                Nikmati sajian catering berkualitas premium bergaya komik yang seru! Cita rasa nusantara yang autentik, siap meramaikan pernikahan, rapat kantor, hingga selamatan keluarga.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-4 pt-2">
                <Link 
                  href="#menu" 
                  className="comic-btn-primary px-8 py-3.5 text-base flex items-center gap-2"
                >
                  Lihat Menu
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link 
                  href="/login" 
                  className="comic-btn-outline px-8 py-3.5 text-base flex items-center justify-center"
                >
                  Pesan Sekarang
                </Link>
              </div>

              {/* Badges strip */}
              <div className="flex items-center gap-6 pt-6 flex-wrap">
                <div className="flex items-center gap-2 bg-white px-3 py-1.5 border-2 border-black rounded shadow-comic-sm">
                  <Award className="w-5 h-5 text-yellow-500" />
                  <span className="font-bold text-sm">Rating 4.9/5</span>
                </div>
                <div className="flex items-center gap-2 bg-white px-3 py-1.5 border-2 border-black rounded shadow-comic-sm">
                  <Users className="w-5 h-5 text-sky-500" />
                  <span className="font-bold text-sm">5000+ Acara</span>
                </div>
              </div>
            </motion.div>

            {/* Right Side - Hero Comic Panel Graphic */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="md:col-span-5 relative hidden md:block"
            >
              {/* Comic Panel Container */}
              <div className="relative border-4 border-black rounded-2xl bg-white p-4 shadow-comic overflow-hidden rotate-2 max-w-sm mx-auto">
                <div className="absolute inset-0 bg-halftone pointer-events-none opacity-[0.06]" />
                
                {/* Comic Header bar */}
                <div className="bg-black text-white py-1 px-3 text-xs font-bold uppercase tracking-wider text-center rounded mb-3">
                  PANEL #1: KETIKA RASA LAPAR MENYERANG!
                </div>

                <div className="aspect-[4/5] bg-[#FED766] border-3 border-black rounded-lg relative overflow-hidden flex flex-col justify-between p-4">
                  <div className="absolute inset-0 bg-halftone pointer-events-none opacity-[0.1]" />
                  
                  {/* Speech bubble */}
                  <div className="bg-white border-3 border-black p-3 rounded-2xl shadow-comic-sm max-w-[85%] self-start relative -rotate-3 mt-2">
                    <div className="font-display text-black text-lg leading-tight">MAU MAKAN CATERING YANG SERU?</div>
                    <div className="absolute bottom-[-12px] left-4 w-0 h-0 border-x-[8px] border-x-transparent border-t-[12px] border-t-black" />
                    <div className="absolute bottom-[-9px] left-[17px] w-0 h-0 border-x-[6px] border-x-transparent border-t-[10px] border-t-white" />
                  </div>

                  <div className="text-8xl self-center my-6">🍲</div>

                  {/* Speech bubble 2 */}
                  <div className="bg-red-500 text-white border-3 border-black p-3 rounded-2xl shadow-comic-sm max-w-[85%] self-end relative rotate-3 mb-2">
                    <div className="font-display text-white text-xl leading-none">ORDER eMAKAN SAJA!</div>
                    <div className="absolute top-[-12px] right-4 w-0 h-0 border-x-[8px] border-x-transparent border-b-[12px] border-b-black" />
                    <div className="absolute top-[-9px] right-[17px] w-0 h-0 border-x-[6px] border-x-transparent border-b-[10px] border-b-red-500" />
                  </div>
                </div>
              </div>

              {/* Offset decorative comic frame */}
              <div className="absolute -inset-2 border-4 border-black rounded-2xl pointer-events-none -rotate-2 -z-10" />
            </motion.div>

          </div>
        </div>
      </section>

      {/* Comic Panels Menu Section */}
      <section id="menu" className="py-20 border-b-4 border-black bg-white">
        <div className="container mx-auto px-4 max-w-7xl">
          
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <div className="inline-block bg-[#85CDFD] text-black font-bold px-4 py-2 border-3 border-black rounded-lg shadow-comic-sm -rotate-1">
              <Utensils className="w-5 h-5 inline mr-2" />
              MENU TERSEDIA
            </div>
            <h2 className="font-display text-4xl sm:text-5xl">PAKET CATERING PILIHAN</h2>
            <p className="text-base font-semibold text-black/70">
              Pilih paket catering yang pas untuk kebutuhan acaramu! Semua dimasak segar dengan resep autentik nusantara.
            </p>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {kategoris.map((kat) => (
              <button
                key={kat}
                onClick={() => setActiveKategori(kat)}
                className={`px-5 py-2 text-sm font-bold uppercase rounded-lg border-3 border-black transition-all ${
                  activeKategori === kat
                    ? "bg-[#FED766] text-black shadow-comic-sm translate-y-[-2px]"
                    : "bg-white text-black hover:bg-yellow-50 active:translate-y-[1px]"
                }`}
              >
                {kat}
              </button>
            ))}
          </div>

          {/* Loading state */}
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="comic-card p-4 animate-pulse bg-white space-y-4">
                  <div className="h-48 bg-gray-200 border-2 border-black rounded-lg" />
                  <div className="h-6 bg-gray-200 border-2 border-black rounded w-3/4" />
                  <div className="h-4 bg-gray-200 border border-black rounded w-1/2" />
                  <div className="h-10 bg-gray-200 border-2 border-black rounded w-full" />
                </div>
              ))}
            </div>
          ) : filteredPakets.length === 0 ? (
            <div className="comic-card p-12 text-center max-w-lg mx-auto bg-yellow-50">
              <div className="text-6xl mb-4">🍽️</div>
              <h3 className="font-display text-2xl mb-2">PAKET BELUM TERSEDIA</h3>
              <p className="font-semibold text-black/60 mb-6">Kategori paket ini belum memiliki menu. Silakan periksa kembali beberapa saat lagi!</p>
              <Button onClick={() => setActiveKategori("Semua")} className="comic-btn-primary px-6 py-2">Lihat Semua Menu</Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPakets.map((paket, index) => (
                <motion.div
                  key={paket.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  className="comic-card comic-card-hover flex flex-col justify-between h-full bg-white relative overflow-hidden group"
                >
                  <div className="p-4">
                    {/* Comic border photo box */}
                    <div className="relative h-48 border-3 border-black rounded-lg overflow-hidden mb-4 bg-yellow-100">
                      {paket.foto1 ? (
                        <img 
                          src={paket.foto1} 
                          alt={paket.nama_paket}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full bg-[#C8796B] flex items-center justify-center">
                          <ChefHat className="w-16 h-16 text-white/50" />
                        </div>
                      )}
                      
                      {/* Portion badge inside photo */}
                      <div className="absolute top-2 left-2 bg-[#85CDFD] border-2 border-black font-bold px-2.5 py-1 text-xs text-black uppercase shadow-comic-sm">
                        {paket.jenis_enum}
                      </div>

                      {/* Category tag */}
                      <div className="absolute bottom-2 right-2 bg-yellow-400 border-2 border-black font-bold px-2.5 py-1 text-xs text-black uppercase shadow-comic-sm">
                        {paket.kategori_enum}
                      </div>
                    </div>

                    <h3 className="font-display text-2xl group-hover:text-red-500 transition-colors line-clamp-1 mb-2">
                      {paket.nama_paket}
                    </h3>

                    <p className="text-sm font-semibold text-black/75 line-clamp-3 mb-4">
                      {paket.deskripsi || "Paket catering spesial dikerjakan oleh chef ahli berpengalaman dengan cita rasa bintang lima."}
                    </p>

                    <div className="flex items-center gap-2 text-sm font-bold bg-[#FAF6EE] p-2 border-2 border-black rounded mb-2">
                      <Users className="w-4 h-4 text-red-500" />
                      <span>Porsi minimum: {paket.jumlah_pax} Pax</span>
                    </div>
                  </div>

                  <div className="p-4 pt-0">
                    <div className="flex items-center justify-between border-t-2 border-black pt-4 mt-2">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-black/50 block">Harga Mulai</span>
                        <span className="font-display text-xl text-[#2D5A4A] dark:text-[#2D5A4A]">
                          Rp {paket.harga_paket.toLocaleString("id-ID")}
                        </span>
                      </div>
                      <Link 
                        href={`/paket/${paket.id}`}
                        className="comic-btn-primary px-4 py-2 text-xs flex items-center gap-1.5"
                      >
                        Pesan
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* View All Button */}
          {!loading && pakets.length > 6 && (
            <div className="text-center mt-12">
              <Link 
                href="/menu" 
                className="inline-block comic-btn-outline px-8 py-3 text-base"
              >
                Lihat Seluruh Menu ({pakets.length})
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Features Strip */}
      <section className="py-20 border-b-4 border-black bg-yellow-100/30">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="text-center mb-16 space-y-2">
            <h2 className="font-display text-4xl sm:text-5xl">MENGAPA HARUS KAMI?</h2>
            <p className="text-base font-semibold text-black/60">3 jurus utama kami untuk kepuasan kuliner Anda!</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: "🥗",
                color: "bg-red-400",
                title: "BAHAN SUPER SEGAR!",
                desc: "Kami hanya memakai bahan segar berkualitas terbaik langsung dari petani dan peternak terpilih.",
              },
              {
                icon: "👨‍🍳",
                color: "bg-yellow-400",
                title: "CHEF SAKTI KAMI!",
                desc: "Diproses oleh tim chef profesional dengan pengalaman tahunan menyajikan ribuan menu lezat.",
              },
              {
                icon: "💰",
                color: "bg-[#85CDFD]",
                title: "HARGA JUJUR!",
                desc: "Tidak ada biaya tersembunyi. Semuanya transparan dan harga sesuai dengan kualitas terbaik.",
              },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="comic-card p-6 bg-white relative overflow-hidden flex flex-col justify-between"
              >
                <div className="absolute inset-0 bg-halftone pointer-events-none opacity-[0.05]" />
                <div className="space-y-4">
                  <div className={`w-16 h-16 rounded-xl border-3 border-black flex items-center justify-center text-4xl ${feature.color} shadow-comic-sm rotate-3`}>
                    {feature.icon}
                  </div>
                  <h3 className="font-display text-xl">{feature.title}</h3>
                  <p className="text-sm font-semibold text-black/70 leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="comic-card p-8 bg-[#FAF6EE] relative overflow-hidden">
            <div className="absolute inset-0 bg-halftone pointer-events-none opacity-[0.06]" />
            <div className="grid md:grid-cols-2 gap-8 items-center z-10 relative">
              <div className="space-y-6">
                <div className="inline-block bg-red-500 text-white font-bold px-3 py-1 border-2 border-black rounded rotate-1">
                  HUBUNGI KAMI
                </div>
                <h2 className="font-display text-3xl sm:text-4xl">ADA PERTANYAAN?</h2>
                <p className="text-sm font-semibold text-black/75">
                  Tim layanan eMAKAN siap membantu mengatur pemesanan catering terbaik untuk acara berhargamu! Hubungi kami kapan saja.
                </p>
                <div className="space-y-3 font-semibold text-sm">
                  <div className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-red-500" />
                    <span>Jl. Catering No. 123, Jakarta</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-[#2D5A4A]" />
                    <span>+62 812-3456-7890</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-[#85CDFD]" />
                    <span>hello@emakan.app</span>
                  </div>
                </div>
              </div>

              {/* Speech bubble contact box */}
              <div className="border-3 border-black bg-white rounded-xl p-6 shadow-comic flex flex-col items-center justify-center text-center py-10 relative rotate-1">
                <div className="text-5xl mb-4 animate-bounce">💬</div>
                <h3 className="font-display text-xl mb-2">TANYA VIA WHATSAPP</h3>
                <p className="text-xs font-semibold text-black/60 mb-6">Konsultasi menu gratis dengan Customer Support kami!</p>
                <a 
                  href="https://wa.me/6281234567890" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="comic-btn-primary px-6 py-2.5 text-sm inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat Sekarang
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
      
    </div>
  )
}