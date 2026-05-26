"use client"  // ← WAJIB ADA DI BARIS PERTAMA!
 
import { createClient } from "@/lib/supabase-client"
import { LogOut } from "lucide-react"
import { useRouter } from "next/navigation"

export default function AdminHeader({ userName, userLevel }: { userName: string, userLevel: string }) {
  const supabase = createClient()
  const router = useRouter()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/login")
  }

  return (
    <header className="bg-white border-b-[3px] border-black px-6 py-5 flex justify-between items-center relative overflow-hidden select-none">
      <div className="absolute inset-0 bg-halftone pointer-events-none opacity-[0.02]" />
      <div className="relative z-10">
        <h1 className="text-xl sm:text-2xl font-display uppercase tracking-tight text-black">{userLevel} DASHBOARD</h1>
        <p className="text-xs text-gray-500 font-bold">Selamat datang kembali, <span className="text-red-500 uppercase">{userName}</span></p>
      </div>
      <button 
        onClick={handleLogout} 
        className="relative z-10 comic-btn bg-red-100 hover:bg-red-200 text-red-600 border-2 border-black px-4 py-2 text-xs font-extrabold uppercase flex items-center gap-1.5"
      >
        <LogOut className="w-4 h-4" />
        <span>Keluar</span>
      </button>
    </header>
  )
}