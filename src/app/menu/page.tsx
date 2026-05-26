"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase-client"
import { ChefHat, Search, Utensils, Users, ArrowRight, SlidersHorizontal } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"

type Paket = {
  id: number
  nama_paket: string
  jenis_enum: "Prasmanan" | "Box"
  kategori_enum: "Pernikahan" | "Selamatan" | "Ulang Tahun" | "Studi Tour" | "Rapat"
  jumlah_pax: number
  harga_paket: number
  deskripsi: string | null
  foto1: string | null
}

export default function MenuCatalogPage() {
  const [pakets, setPakets] = useState<Paket[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [selectedKategori, setSelectedKategori] = useState<string>("Semua")
  const [selectedJenis, setSelectedJenis] = useState<string>("Semua")
  const [sortBy, setSortBy] = useState<string>("default")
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
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // Filter & Sort Logic
  const filteredPakets = pakets
    .filter((paket) => {
      const matchesSearch = paket.nama_paket.toLowerCase().includes(search.toLowerCase()) || 
        (paket.deskripsi && paket.deskripsi.toLowerCase().includes(search.toLowerCase()))
      const matchesKategori = selectedKategori === "Semua" || paket.kategori_enum === selectedKategori
      const matchesJenis = selectedJenis === "Semua" || paket.jenis_enum === selectedJenis

      return matchesSearch && matchesKategori && matchesJenis
    })
    .sort((a, b) => {
      if (sortBy === "price_asc") return a.harga_paket - b.harga_paket
      if (sortBy === "price_desc") return b.harga_paket - a.harga_paket
      if (sortBy === "pax_asc") return a.jumlah_pax - b.jumlah_pax
      return 0 // default
    })

  const kategoris = ["Semua", "Pernikahan", "Selamatan", "Ulang Tahun", "Studi Tour", "Rapat"]
  const jenises = ["Semua", "Prasmanan", "Box"]

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-black pb-20 pt-8 relative">
      <div className="absolute inset-0 bg-halftone pointer-events-none opacity-[0.08]" />

      <div className="container mx-auto max-w-7xl px-4 relative z-10">
        
        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-4">
          <div className="inline-block bg-[#FED766] border-3 border-black text-black font-extrabold px-4 py-1.5 rounded-lg shadow-comic-sm -rotate-1 text-sm uppercase">
            HALAMAN KATALOG
          </div>
          <h1 className="font-display text-4xl sm:text-6xl tracking-tight uppercase">
            DAFTAR MENU eMAKAN
          </h1>
          <p className="text-sm sm:text-base font-semibold text-black/70">
            Jelajahi beragam menu catering terbaik kami. Cari, saring, dan temukan paket paling lezat untuk kelancaran acaramu!
          </p>
        </div>

        {/* Filters Panel */}
        <div className="comic-card p-6 bg-white mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            
            {/* Search Input */}
            <div className="lg:col-span-4 relative">
              <label className="text-xs uppercase font-extrabold tracking-wider block mb-2">Cari Menu</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Cari nasi box, prasmanan..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-[#FAF6EE] border-3 border-black rounded-lg text-sm font-semibold focus:outline-none focus:bg-white"
                />
                <Search className="w-5 h-5 absolute left-3.5 top-2.5 text-black/60" />
              </div>
            </div>

            {/* Kategori Selector */}
            <div className="lg:col-span-3">
              <label className="text-xs uppercase font-extrabold tracking-wider block mb-2">Kategori Acara</label>
              <select
                value={selectedKategori}
                onChange={(e) => setSelectedKategori(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF6EE] border-3 border-black rounded-lg text-sm font-bold focus:outline-none"
              >
                {kategoris.map((kat) => (
                  <option key={kat} value={kat}>{kat}</option>
                ))}
              </select>
            </div>

            {/* Jenis Selector */}
            <div className="lg:col-span-25 lg:col-span-2">
              <label className="text-xs uppercase font-extrabold tracking-wider block mb-2">Tipe Sajian</label>
              <select
                value={selectedJenis}
                onChange={(e) => setSelectedJenis(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF6EE] border-3 border-black rounded-lg text-sm font-bold focus:outline-none"
              >
                {jenises.map((jen) => (
                  <option key={jen} value={jen}>{jen}</option>
                ))}
              </select>
            </div>

            {/* Sort Selector */}
            <div className="lg:col-span-3">
              <label className="text-xs uppercase font-extrabold tracking-wider block mb-2">Urutkan</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAF6EE] border-3 border-black rounded-lg text-sm font-bold focus:outline-none"
              >
                <option value="default">Terbaru</option>
                <option value="price_asc">Harga Terendah</option>
                <option value="price_desc">Harga Tertinggi</option>
                <option value="pax_asc">Porsi Minimum Terkecil</option>
              </select>
            </div>

          </div>
        </div>

        {/* Menu Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="comic-card p-4 animate-pulse bg-white space-y-4">
                <div className="h-48 bg-gray-200 border-2 border-black rounded-lg" />
                <div className="h-6 bg-gray-200 border-2 border-black rounded w-3/4" />
                <div className="h-4 bg-gray-200 border border-black rounded w-1/2" />
                <div className="h-10 bg-gray-200 border-2 border-black rounded w-full" />
              </div>
            ))}
          </div>
        ) : filteredPakets.length === 0 ? (
          <div className="comic-card p-12 text-center max-w-xl mx-auto bg-white py-16">
            <div className="text-7xl mb-4">🔍</div>
            <h3 className="font-display text-3xl mb-2">TIDAK ADA HASIL</h3>
            <p className="font-semibold text-black/60 mb-6">
              Kami tidak dapat menemukan menu catering dengan filter tersebut. Coba ganti kata kunci pencarian atau filter Anda!
            </p>
            <button
              onClick={() => {
                setSearch("")
                setSelectedKategori("Semua")
                setSelectedJenis("Semua")
                setSortBy("default")
              }}
              className="comic-btn-primary px-6 py-2.5 text-sm"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div>
            <div className="bg-black text-white px-4 py-2 text-xs font-bold uppercase tracking-wider rounded border-3 border-black inline-block mb-6 shadow-comic-sm">
              Menampilkan {filteredPakets.length} Menu
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPakets.map((paket, index) => (
                <div
                  key={paket.id}
                  className="comic-card comic-card-hover bg-white flex flex-col justify-between h-full relative overflow-hidden group"
                >
                  <div className="p-4">
                    {/* Photo box with comic borders */}
                    <div className="relative h-48 border-3 border-black rounded-lg overflow-hidden mb-4 bg-yellow-50">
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
                      
                      {/* Portion type badge */}
                      <div className="absolute top-2 left-2 bg-[#85CDFD] border-2 border-black font-bold px-2 py-0.5 text-[10px] text-black uppercase shadow-comic-sm">
                        {paket.jenis_enum}
                      </div>

                      {/* Category tag */}
                      <div className="absolute bottom-2 right-2 bg-yellow-400 border-2 border-black font-bold px-2 py-0.5 text-[10px] text-black uppercase shadow-comic-sm">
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
                        <span className="font-display text-xl text-[#2D5A4A]">
                          Rp {paket.harga_paket.toLocaleString("id-ID")}
                        </span>
                      </div>
                      <Link
                        href={`/paket/${paket.id}`}
                        className="comic-btn-primary px-4 py-2 text-xs flex items-center gap-1.5"
                      >
                        Detail
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
