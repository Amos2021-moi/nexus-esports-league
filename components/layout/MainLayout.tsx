"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import Link from "next/link"
import { 
  LayoutDashboard, User, Shield, Calendar, Trophy, Users, Award, Newspaper,
  LogOut, Menu, X, Settings, ClipboardList
} from "lucide-react"

// Player menu items
const playerMenu = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Profile", href: "/dashboard/profile", icon: User },
  { name: "My Squads", href: "/dashboard/squads", icon: Shield },
  { name: "Fixtures", href: "/dashboard/fixtures", icon: Calendar },
  { name: "Standings", href: "/dashboard/standings", icon: Trophy },
  { name: "Statistics", href: "/dashboard/statistics", icon: Users },
  { name: "Awards", href: "/dashboard/awards", icon: Award },
  { name: "Community", href: "/dashboard/community", icon: Newspaper },
]

// Admin menu items
const adminMenu = [
  { name: "Overview", href: "/admin", icon: LayoutDashboard },
  { name: "Players", href: "/admin/players", icon: Users },
  { name: "Seasons", href: "/admin/seasons", icon: Trophy },
  { name: "Fixtures", href: "/admin/league", icon: Calendar },
  { name: "Results", href: "/admin/results", icon: ClipboardList },
  { name: "News", href: "/admin/news", icon: Newspaper },
  { name: "Awards", href: "/admin/awards", icon: Award },
  { name: "Settings", href: "/admin/settings", icon: Settings },
]

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  const isAdmin = session?.user?.role === "ADMIN"
  const menuItems = isAdmin ? adminMenu : playerMenu
  const dashboardName = isAdmin ? "Admin Panel" : "Player Dashboard"
  const bgGradient = isAdmin 
    ? "bg-gradient-to-b from-gray-900 to-gray-800" 
    : "bg-gradient-to-b from-indigo-900 via-purple-900 to-pink-800"

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin")
    }
  }, [status, router])

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    )
  }

  if (!session) return null

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Mobile menu button */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="fixed left-4 top-4 z-50 rounded-lg bg-gray-800 p-2 text-white lg:hidden"
      >
        {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-40 h-screen w-72 transform ${bgGradient} transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-center border-b border-white/10">
          <div className="text-center">
            <h1 className="text-xl font-bold text-white">Nexus Esports</h1>
            <p className="text-xs text-white/50">{dashboardName}</p>
          </div>
        </div>

        {/* User Info */}
        <div className="border-b border-white/10 px-4 py-4">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-full bg-white/10 flex items-center justify-center">
              <span className="text-white font-semibold">
                {session.user?.name?.charAt(0) || "U"}
              </span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-white">{session.user?.name}</p>
              <p className="text-xs text-white/50">{session.user?.email}</p>
            </div>
            {isAdmin && (
              <div className="px-2 py-1 bg-red-500/20 rounded-full">
                <span className="text-xs font-bold text-red-400">ADMIN</span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          {menuItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setIsSidebarOpen(false)}
              className="flex items-center space-x-3 rounded-lg px-3 py-2.5 text-white/70 hover:bg-white/10 hover:text-white transition-all duration-200"
            >
              <item.icon size={18} />
              <span className="text-sm font-medium">{item.name}</span>
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t border-white/10 p-4">
          <button
            onClick={() => router.push("/api/auth/signout")}
            className="flex w-full items-center space-x-3 rounded-lg px-3 py-2.5 text-white/70 hover:bg-white/10 hover:text-white transition-all duration-200"
          >
            <LogOut size={18} />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-72 min-h-screen">
        <div className="p-6">{children}</div>
      </main>
    </div>
  )
}