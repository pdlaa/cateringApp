"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Menu, X, ShoppingBag, User, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase-client"

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userName, setUserName] = useState("")
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30)
    }
    window.addEventListener("scroll", handleScroll)
    checkAuth()
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const checkAuth = async () => {
    const { data } = await supabase.auth.getSession()
    const session = data?.session
    
    if (session && session.user.email) {
      setIsLoggedIn(true)
      const userEmail = session.user.email
      
      const { data: userData } = await supabase
        .from("users")
        .select("name")
        .eq("email", userEmail)
        .single()
      
      if (userData?.name) {
        setUserName(userData.name)
      } else {
        const { data: pelangganData } = await supabase
          .from("pelanggans")
          .select("name_pelanggan")
          .eq("email", userEmail)
          .single()
        
        if (pelangganData?.name_pelanggan) {
          setUserName(pelangganData.name_pelanggan)
        }
      }
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setIsLoggedIn(false)
    setUserName("")
    router.push("/")
    router.refresh()
  }

  return (
    <>
      {/* Desktop Navbar */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 border-b-4 border-black bg-white transition-all duration-300 ${
          scrolled ? "py-2 shadow-comic-sm" : "py-4"
        }`}
      >
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <motion.div
                whileHover={{ rotate: 10, scale: 1.1 }}
                className="w-9 h-9 bg-[#FED766] border-2 border-black rounded-lg flex items-center justify-center shadow-comic-sm"
              >
                <ShoppingBag className="w-5 h-5 text-black" />
              </motion.div>
              <span className="font-display text-2xl font-bold text-black border-2 border-black bg-white px-2 py-0.5 rounded shadow-comic-sm rotate-[-2deg] inline-block">
                eMAKAN
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6 font-extrabold uppercase text-xs tracking-wider">
              <Link href="/" className="hover:text-red-500 transition-colors">Beranda</Link>
              <Link href="/menu" className="hover:text-red-500 transition-colors">Menu</Link>
              {isLoggedIn && (
                <Link href="/pesanan" className="hover:text-red-500 transition-colors">Pesananku</Link>
              )}
            </nav>

            {/* CTA Buttons - Conditional */}
            <div className="hidden md:flex items-center gap-3">
              {isLoggedIn ? (
                <>
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-yellow-100 border-2 border-black rounded-md font-bold text-xs">
                    <User className="w-3.5 h-3.5" />
                    <span>{userName || "User"}</span>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="comic-btn-outline text-xs px-4 py-1.5 border-2 border-black bg-red-100 hover:bg-red-200 text-red-600 font-bold"
                  >
                    Keluar
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="font-bold text-xs uppercase hover:underline mr-2">
                    Masuk
                  </Link>
                  <Link 
                    href="/register"
                    className="comic-btn-primary text-xs px-4 py-1.5 border-2"
                  >
                    Daftar Akun
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 border-2 border-black rounded-lg bg-yellow-100 text-black shadow-comic-sm"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-[68px] left-0 right-0 z-40 bg-white border-b-4 border-black p-6 shadow-comic flex flex-col gap-4 md:hidden"
          >
            <nav className="flex flex-col gap-4 font-bold uppercase text-sm">
              <Link href="/" onClick={() => setMobileMenuOpen(false)} className="hover:text-red-500">Beranda</Link>
              <Link href="/menu" onClick={() => setMobileMenuOpen(false)} className="hover:text-red-500">Menu</Link>
              {isLoggedIn && (
                <Link href="/pesanan" onClick={() => setMobileMenuOpen(false)} className="hover:text-red-500">Pesananku</Link>
              )}
            </nav>
            
            <div className="border-t border-black pt-4 flex flex-col gap-3">
              {isLoggedIn ? (
                <>
                  <div className="flex items-center justify-center gap-2 p-2 bg-yellow-100 border-2 border-black rounded-md font-bold text-xs">
                    <User className="w-4 h-4" />
                    <span>{userName || "User"}</span>
                  </div>
                  <button 
                    onClick={() => {
                      handleLogout()
                      setMobileMenuOpen(false)
                    }}
                    className="comic-btn-outline w-full py-2 bg-red-100 text-red-600 font-bold border-2"
                  >
                    Keluar
                  </button>
                </>
              ) : (
                <>
                  <Link 
                    href="/login" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2 font-bold uppercase text-sm border-2 border-black rounded-lg hover:bg-black/5"
                  >
                    Masuk
                  </Link>
                  <Link 
                    href="/register" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="comic-btn-primary w-full py-2 text-center text-sm border-2"
                  >
                    Daftar Akun
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}