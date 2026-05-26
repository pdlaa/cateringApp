"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase-client"
import { AlertCircle, ChefHat, Shield, Truck, User, UserPlus } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

type StaffLevel = "admin" | "owner" | "kurir"

export default function RegisterPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [activeTab, setActiveTab] = useState<"pelanggan" | "staff">("pelanggan")
  const [staffRole, setStaffRole] = useState<StaffLevel>("admin")
  const supabase = createClient()

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const name = formData.get("name") as string

    try {
      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password,
      })

      if (authError) throw authError

      if (data.user) {
        if (activeTab === "pelanggan") {
          const tgl_lahir = formData.get("tgl_lahir") as string
          const telepon = formData.get("telepon") as string
          const alamat1 = formData.get("alamat1") as string
          const alamat2 = formData.get("alamat2") as string
          const alamat3 = formData.get("alamat3") as string
          const kartu_id = formData.get("kartu_id") as string

          const { error: insertError } = await supabase
            .from("pelanggans")
            .insert({
              email,
              name_pelanggan: name,
              password: password,
              tgl_lahir: tgl_lahir || null,
              telepon: telepon || null,
              alamat1: alamat1 || null,
              alamat2: alamat2 || null,
              alamat3: alamat3 || null,
              kartu_id: kartu_id || null,
            })

          if (insertError) throw insertError
        } else {
          const { error: insertError } = await supabase
            .from("users")
            .insert({
              email,
              name: name,
              password: password,
              level: staffRole,
            })

          if (insertError) throw insertError
        }
      }

      toast.success("Registrasi berhasil! Silakan login.")
      router.push("/login")
    } catch (err: any) {
      console.error(err)
      setError(err.message || "Terjadi kesalahan saat registrasi")
    } finally {
      setLoading(false)
    }
  }

  const isStaff = activeTab === "staff"

  const inputClass = "w-full px-4 py-2.5 bg-[#FAF6EE] border-[2.5px] border-black rounded-lg text-sm font-semibold placeholder:text-black/30 focus:outline-none focus:border-[#2D5A4A] focus:shadow-[0_0_0_3px_rgba(45,90,74,0.15)] transition-all"
  const labelClass = "block text-[10px] font-extrabold uppercase tracking-widest text-black/60 mb-1.5"

  return (
    <div className="min-h-screen bg-[#FAF6EE] relative flex items-center justify-center px-4 py-12 overflow-hidden">
      {/* Halftone background */}
      <div className="absolute inset-0 bg-halftone pointer-events-none opacity-[0.07]" />

      {/* Comic decorative blobs */}
      <div className="absolute top-8 left-6 w-20 h-20 bg-[#85CDFD] border-[3px] border-black rounded-full opacity-50 rotate-12 hidden md:block" />
      <div className="absolute top-24 right-10 w-14 h-14 bg-[#FED766] border-[3px] border-black rounded-full opacity-60 -rotate-6 hidden md:block" />
      <div className="absolute bottom-10 left-14 w-10 h-10 bg-[#C8796B] border-[3px] border-black rounded-full opacity-50 hidden md:block" />
      <div className="absolute bottom-20 right-8 w-16 h-16 bg-[#FED766] border-[3px] border-black rounded-xl rotate-12 opacity-40 hidden md:block" />

      {/* Brand tag */}
      <div className="absolute top-8 right-8 rotate-12 hidden lg:block">
        <div className="bg-[#85CDFD] border-[3px] border-black px-3 py-1.5 font-display text-sm uppercase shadow-[3px_3px_0_#000] -rotate-2">
          ✦ eMAKAN ✦
        </div>
      </div>

      {/* Main Card */}
      <div className="relative w-full max-w-2xl z-10">
        {/* Offset shadow (comic panel) */}
        <div className="absolute inset-0 translate-x-[6px] translate-y-[6px] bg-black rounded-2xl" />

        <div className="relative bg-white border-[3px] border-black rounded-2xl overflow-hidden">

          {/* Header Banner */}
          <div className={`px-8 pt-8 pb-6 transition-colors duration-300 ${isStaff ? "bg-[#C8796B]" : "bg-[#85CDFD]"}`}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-14 h-14 bg-white border-[3px] border-black rounded-xl flex items-center justify-center shadow-[3px_3px_0_#000] shrink-0">
                {isStaff
                  ? <Shield className="w-7 h-7 text-[#C8796B]" />
                  : <UserPlus className="w-7 h-7 text-[#2D5A4A]" />
                }
              </div>
              <div>
                <div className="font-display text-2xl uppercase leading-none text-black">
                  {isStaff ? "DAFTAR STAFF" : "BUAT AKUN"}
                </div>
                <div className="text-xs font-bold text-black/70 uppercase tracking-widest mt-0.5">
                  {isStaff ? "Registrasi Internal" : "Portal Pelanggan Baru"}
                </div>
              </div>
            </div>

            {/* Tab Switcher */}
            <div className="flex bg-black/10 border-[2px] border-black/30 rounded-lg p-1 gap-1">
              <button
                type="button"
                onClick={() => setActiveTab("pelanggan")}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-extrabold uppercase tracking-wider transition-all ${
                  activeTab === "pelanggan"
                    ? "bg-white text-black border-[2px] border-black shadow-[2px_2px_0_#000]"
                    : "text-black/60 hover:text-black hover:bg-white/30"
                }`}
              >
                <User className="w-3.5 h-3.5" />
                Pelanggan
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("staff")}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-extrabold uppercase tracking-wider transition-all ${
                  activeTab === "staff"
                    ? "bg-white text-black border-[2px] border-black shadow-[2px_2px_0_#000]"
                    : "text-black/60 hover:text-black hover:bg-white/30"
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                Staff Internal
              </button>
            </div>
          </div>

          {/* Form Body */}
          <div className="px-8 py-6">

            {/* Error */}
            {error && (
              <div className="mb-5 flex items-start gap-2 bg-red-50 border-[2px] border-red-500 rounded-lg px-4 py-3 shadow-[2px_2px_0_#ef4444]">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <p className="text-sm font-bold text-red-700">{error}</p>
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-5">

              {/* ---- STAFF FORM ---- */}
              {isStaff && (
                <div className="space-y-5">
                  {/* Role Selector */}
                  <div className="space-y-2">
                    <label className={labelClass}>Pilih Role</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(["admin", "owner", "kurir"] as StaffLevel[]).map((role) => {
                        const icons = {
                          admin: <Shield className="w-4 h-4" />,
                          owner: <ChefHat className="w-4 h-4" />,
                          kurir: <Truck className="w-4 h-4" />,
                        }
                        const colors = {
                          admin: "bg-[#C8796B] text-white border-[#C8796B]",
                          owner: "bg-[#FED766] text-black border-[#FED766]",
                          kurir: "bg-[#85CDFD] text-black border-[#85CDFD]",
                        }
                        const isSelected = staffRole === role
                        return (
                          <button
                            key={role}
                            type="button"
                            onClick={() => setStaffRole(role)}
                            className={`flex flex-col items-center justify-center gap-1 py-2.5 rounded-lg border-[2px] text-xs font-extrabold uppercase transition-all ${
                              isSelected
                                ? `${colors[role]} shadow-[2px_2px_0_#000] -translate-y-[1px]`
                                : "bg-white text-black/50 border-black/20 hover:border-black hover:text-black"
                            }`}
                          >
                            {icons[role]}
                            {role}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="name" className={labelClass}>Nama Lengkap</label>
                      <input id="name" name="name" type="text" placeholder="Nama Staff" required className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="email" className={labelClass}>Email Staff</label>
                      <input id="email" name="email" type="email" placeholder="staff@catering.app" required className={inputClass} />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="password" className={labelClass}>Password</label>
                    <input id="password" name="password" type="password" placeholder="Min. 8 karakter" required className={inputClass} />
                  </div>
                </div>
              )}

              {/* ---- PELANGGAN FORM ---- */}
              {!isStaff && (
                <div className="space-y-4">
                  {/* Section: Identitas */}
                  <div className="flex items-center gap-2 pb-1 border-b-[2px] border-dashed border-black/20">
                    <User className="w-4 h-4 text-[#2D5A4A]" />
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-black/50">Identitas Diri</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="name" className={labelClass}>Nama Lengkap</label>
                      <input id="name" name="name" type="text" placeholder="John Doe" required className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="tgl_lahir" className={labelClass}>Tanggal Lahir</label>
                      <input id="tgl_lahir" name="tgl_lahir" type="date" className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="email" className={labelClass}>Email</label>
                      <input id="email" name="email" type="email" placeholder="nama@email.com" required className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="telepon" className={labelClass}>Nomor Telepon</label>
                      <input id="telepon" name="telepon" type="tel" placeholder="08123456789" className={inputClass} />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="kartu_id" className={labelClass}>Nomor KTP / Identitas</label>
                    <input id="kartu_id" name="kartu_id" type="text" placeholder="Nomor KTP 16 digit" className={inputClass} />
                  </div>

                  {/* Section: Alamat */}
                  <div className="flex items-center gap-2 pb-1 border-b-[2px] border-dashed border-black/20 mt-2">
                    <span className="text-lg">📍</span>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-black/50">Alamat Pengiriman</span>
                  </div>

                  <div>
                    <label htmlFor="alamat1" className={labelClass}>Alamat Lengkap (Jalan/Gedung)</label>
                    <input id="alamat1" name="alamat1" type="text" placeholder="Jl. Contoh No. 123" required className={inputClass} />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="alamat2" className={labelClass}>Kelurahan / Kecamatan</label>
                      <input id="alamat2" name="alamat2" type="text" placeholder="Kelurahan, Kecamatan" className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="alamat3" className={labelClass}>Kota / Kabupaten</label>
                      <input id="alamat3" name="alamat3" type="text" placeholder="Kota/Kabupaten" className={inputClass} />
                    </div>
                  </div>

                  {/* Section: Security */}
                  <div className="flex items-center gap-2 pb-1 border-b-[2px] border-dashed border-black/20 mt-2">
                    <span className="text-lg">🔒</span>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-black/50">Keamanan Akun</span>
                  </div>

                  <div>
                    <label htmlFor="password" className={labelClass}>Password</label>
                    <input id="password" name="password" type="password" placeholder="Min. 8 karakter" required className={inputClass} />
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className={`w-full flex items-center justify-center gap-2 py-3 mt-2 border-[3px] border-black rounded-xl font-display text-lg uppercase tracking-wider transition-all select-none shadow-[4px_4px_0_#000] active:shadow-[1px_1px_0_#000] active:translate-x-[3px] active:translate-y-[3px] hover:-translate-y-[1px] hover:shadow-[5px_5px_0_#000] disabled:opacity-50 disabled:pointer-events-none ${
                  isStaff
                    ? "bg-[#C8796B] text-white hover:bg-[#b86a5b]"
                    : "bg-[#2D5A4A] text-white hover:bg-[#1e3e32]"
                }`}
              >
                {loading ? (
                  <>
                    <span className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full" />
                    Memproses...
                  </>
                ) : (
                  <>
                    <UserPlus className="w-5 h-5" />
                    Daftar Sekarang
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-[2px] bg-black/10" />
              <span className="text-[10px] font-extrabold uppercase text-black/30 tracking-widest">atau</span>
              <div className="flex-1 h-[2px] bg-black/10" />
            </div>

            {/* Login link */}
            <div className="text-center">
              <span className="text-sm font-semibold text-black/50">Sudah punya akun?{" "}</span>
              <Link
                href="/login"
                className="text-sm font-extrabold text-[#2D5A4A] underline underline-offset-2 hover:text-[#C8796B] transition-colors uppercase"
              >
                Login di sini →
              </Link>
            </div>
          </div>

          {/* Bottom strip decoration */}
          <div className={`h-2 ${isStaff ? "bg-[#C8796B]" : "bg-[#85CDFD]"} border-t-[2px] border-black`} />
        </div>
      </div>
    </div>
  )
}