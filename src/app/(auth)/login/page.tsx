"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase-client"
import { AlertCircle, ChefHat, Shield, Truck, User, LogIn, Zap } from "lucide-react"
import Link from "next/link"

type StaffLevel = "admin" | "owner" | "kurir"

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [activeTab, setActiveTab] = useState<"pelanggan" | "staff">("pelanggan")
  const [selectedRole, setSelectedRole] = useState<StaffLevel>("admin")
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    try {
      const { data, error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (loginError) throw loginError
      if (!data.user) throw new Error("Login gagal, cek email dan password.")

      if (activeTab === "staff") {
        const { data: userData, error: userError } = await supabase
          .from("users")
          .select("level")
          .eq("email", email)
          .single()

        if (userError || !userData) {
          throw new Error("Akun Staff tidak ditemukan di database.")
        }

        const userLevel = userData.level
        if (!userLevel) {
          throw new Error("Level akun tidak tersedia.")
        }

        if (userLevel !== selectedRole) {
          throw new Error(`Akun ini terdaftar sebagai ${userLevel.toUpperCase()}, bukan ${selectedRole.toUpperCase()}.`)
        }

        if (userLevel === "admin") {
          router.push("/admin/paket")
        } else if (userLevel === "owner") {
          router.push("/owner")
        } else if (userLevel === "kurir") {
          router.push("/kurir")
        }
      } else {
        router.push("/")
      }

      router.refresh()
    } catch (err: any) {
      console.error(err)
      setError(err.message || "Terjadi kesalahan saat login")
    } finally {
      setLoading(false)
    }
  }

  const isStaff = activeTab === "staff"

  return (
    <div className="min-h-screen bg-[#FAF6EE] relative flex items-center justify-center px-4 py-12 overflow-hidden">
      {/* Halftone background */}
      <div className="absolute inset-0 bg-halftone pointer-events-none opacity-[0.07]" />

      {/* Decorative comic speech bubbles / blobs */}
      <div className="absolute top-10 left-8 w-24 h-24 bg-[#FED766] border-[3px] border-black rounded-full opacity-60 rotate-12 hidden md:block" />
      <div className="absolute bottom-16 right-10 w-16 h-16 bg-[#85CDFD] border-[3px] border-black rounded-full opacity-70 -rotate-6 hidden md:block" />
      <div className="absolute top-1/3 right-6 w-10 h-10 bg-[#C8796B] border-[3px] border-black rounded-full opacity-50 hidden md:block" />
      <div className="absolute bottom-1/4 left-12 w-12 h-12 bg-[#FED766] border-[3px] border-black rounded-lg rotate-45 opacity-40 hidden md:block" />

      {/* ZAP decoration top-right */}
      <div className="absolute top-8 right-8 rotate-12 hidden lg:block">
        <div className="bg-[#FED766] border-[3px] border-black px-3 py-1.5 font-display text-sm uppercase shadow-[3px_3px_0_#000] rotate-3">
          ✦ eMAKAN ✦
        </div>
      </div>

      {/* Main Card */}
      <div className="relative w-full max-w-md z-10">
        {/* Offset shadow card (comic panel effect) */}
        <div className="absolute inset-0 translate-x-[6px] translate-y-[6px] bg-black rounded-2xl" />

        <div className="relative bg-white border-[3px] border-black rounded-2xl overflow-hidden">

          {/* Header Banner */}
          <div className={`px-8 pt-8 pb-6 transition-colors duration-300 ${isStaff ? "bg-[#C8796B]" : "bg-[#FED766]"}`}>
            <div className="flex items-center gap-3 mb-3">
              {/* Icon badge */}
              <div className="w-14 h-14 bg-white border-[3px] border-black rounded-xl flex items-center justify-center shadow-[3px_3px_0_#000]">
                {isStaff
                  ? <Shield className="w-7 h-7 text-[#C8796B]" />
                  : <ChefHat className="w-7 h-7 text-[#2D5A4A]" />
                }
              </div>
              <div>
                <div className="font-display text-2xl uppercase leading-none text-black">
                  {isStaff ? "STAFF LOGIN" : "MASUK"}
                </div>
                <div className="text-xs font-bold text-black/70 uppercase tracking-widest mt-0.5">
                  {isStaff ? "Akses Internal" : "Portal Pelanggan"}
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
                Staff
              </button>
            </div>
          </div>

          {/* Form Body */}
          <div className="px-8 py-6">

            {/* Error Message */}
            {error && (
              <div className="mb-5 flex items-start gap-2 bg-red-50 border-[2px] border-red-500 rounded-lg px-4 py-3 shadow-[2px_2px_0_#ef4444]">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <p className="text-sm font-bold text-red-700">{error}</p>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">

              {/* Role Selector — Staff only */}
              {isStaff && (
                <div className="space-y-2">
                  <label className="text-[10px] font-extrabold uppercase tracking-widest text-black/60">
                    Pilih Role
                  </label>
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
                      const isSelected = selectedRole === role
                      return (
                        <button
                          key={role}
                          type="button"
                          onClick={() => setSelectedRole(role)}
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
              )}

              {/* Email Field */}
              <div className="space-y-1.5">
                <label htmlFor="email" className="text-[10px] font-extrabold uppercase tracking-widest text-black/60">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder={isStaff ? "staff@catering.app" : "nama@email.com"}
                  required
                  className="w-full px-4 py-2.5 bg-[#FAF6EE] border-[2.5px] border-black rounded-lg text-sm font-semibold placeholder:text-black/30 focus:outline-none focus:border-[#2D5A4A] focus:shadow-[0_0_0_3px_rgba(45,90,74,0.15)] transition-all"
                />
              </div>

              {/* Password Field */}
              <div className="space-y-1.5">
                <label htmlFor="password" className="text-[10px] font-extrabold uppercase tracking-widest text-black/60">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  required
                  className="w-full px-4 py-2.5 bg-[#FAF6EE] border-[2.5px] border-black rounded-lg text-sm font-semibold placeholder:text-black/30 focus:outline-none focus:border-[#2D5A4A] focus:shadow-[0_0_0_3px_rgba(45,90,74,0.15)] transition-all"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className={`w-full flex items-center justify-center gap-2 py-3 mt-2 border-[3px] border-black rounded-xl font-display text-lg uppercase tracking-wider transition-all select-none shadow-[4px_4px_0_#000] active:shadow-[1px_1px_0_#000] active:translate-x-[3px] active:translate-y-[3px] hover:-translate-y-[1px] hover:shadow-[5px_5px_0_#000] disabled:opacity-50 disabled:pointer-events-none ${
                  isStaff
                    ? "bg-[#C8796B] text-white hover:bg-[#b86a5b]"
                    : "bg-[#FED766] text-black hover:bg-[#ffe07a]"
                }`}
              >
                {loading ? (
                  <>
                    <span className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full" />
                    Memproses...
                  </>
                ) : (
                  <>
                    <LogIn className="w-5 h-5" />
                    Masuk sebagai {isStaff ? selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1) : "Pelanggan"}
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

            {/* Register link */}
            <div className="text-center">
              <span className="text-sm font-semibold text-black/50">Belum punya akun?{" "}</span>
              <Link
                href="/register"
                className="text-sm font-extrabold text-[#2D5A4A] underline underline-offset-2 hover:text-[#C8796B] transition-colors uppercase"
              >
                Daftar Sekarang →
              </Link>
            </div>
          </div>

          {/* Bottom strip decoration */}
          <div className={`h-2 ${isStaff ? "bg-[#C8796B]" : "bg-[#FED766]"} border-t-[2px] border-black`} />
        </div>
      </div>
    </div>
  )
}