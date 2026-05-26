"use client"  // ← WAJIB ADA DI BARIS PERTAMA!
 
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Package, Users, Truck, LayoutDashboard, CreditCard, BarChart3 } from "lucide-react"

const menuItems = {
  admin: [
    { href: "/admin", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/admin/paket", icon: Package, label: "Kelola Paket" },
    { href: "/admin/pesanan", icon: Users, label: "Pesanan" },
    { href: "/admin/pembayaran", icon: CreditCard, label: "Pembayaran" },
  ],
  owner: [
    { href: "/owner", icon: BarChart3, label: "Laporan" },
    { href: "/owner/users", icon: Users, label: "Kelola Staff" },
  ],
  kurir: [
    { href: "/kurir", icon: Truck, label: "Pengiriman" },
    { href: "/kurir/riwayat", icon: LayoutDashboard, label: "Riwayat" },
  ],
}

export default function AdminSidebar({ userLevel }: { userLevel: string }) {
  const pathname = usePathname()
  const items = menuItems[userLevel as keyof typeof menuItems] || menuItems.admin

  return (
    <aside className="w-64 bg-white border-r-[3px] border-black flex flex-col min-h-screen relative overflow-hidden select-none">
      <div className="absolute inset-0 bg-halftone pointer-events-none opacity-[0.03]" />
      
      {/* Sidebar Header Brand */}
      <div className="p-6 border-b-[3px] border-black bg-[#FED766] relative z-10">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-white border-2 border-black rounded-xl flex items-center justify-center shadow-comic-sm group-hover:rotate-6 transition-all duration-200">
            <Package className="w-5 h-5 text-black" />
          </div>
          <span className="font-display text-2xl uppercase tracking-wider text-black">eMAKAN</span>
        </Link>
      </div>

      {/* Menu Navigation */}
      <nav className="flex-1 p-4 space-y-3 relative z-10">
        <div className="text-[10px] uppercase font-extrabold text-black/40 px-3 tracking-wider mb-2">MENU UTAMA ({userLevel})</div>
        
        {items.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 border-2 border-black rounded-xl text-xs font-bold uppercase transition-all duration-150 ${
                isActive
                  ? "bg-[#85CDFD] text-black shadow-comic-sm translate-y-[-2px] translate-x-[-1px]"
                  : "bg-white text-black hover:bg-yellow-50 hover:translate-y-[-1px] shadow-sm"
              }`}
            >
              <item.icon className="w-4 h-4 text-black shrink-0" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Back button home */}
      <div className="p-4 border-t-[3px] border-black bg-white relative z-10">
        <Link 
          href="/" 
          className="flex items-center justify-center gap-2 px-3 py-2.5 border-2 border-black rounded-lg text-xs font-bold uppercase bg-yellow-50 text-black hover:bg-yellow-100 shadow-comic-sm transition-all"
        >
          ← Ke Beranda
        </Link>
      </div>
    </aside>
  )
}