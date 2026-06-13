"use client"

import { useEffect, useState } from "react"
import { Users, Trophy, Calendar, CheckCircle, TrendingUp, Award } from "lucide-react"

interface Stats {
  totalPlayers: number
  activeSeasons: number
  totalFixtures: number
  completedResults: number
}

export default function AdminOverview() {
  const [stats, setStats] = useState<Stats>({
    totalPlayers: 0,
    activeSeasons: 0,
    totalFixtures: 0,
    completedResults: 0
  })

  useEffect(() => {
    fetchStats()
  }, [])

  async function fetchStats() {
    const res = await fetch("/api/admin/stats")
    const data = await res.json()
    setStats(data)
  }

  const statCards = [
    { name: "Total Players", value: stats.totalPlayers, icon: Users, color: "bg-blue-500", change: "+12%", changeColor: "text-green-400" },
    { name: "Active Seasons", value: stats.activeSeasons, icon: Trophy, color: "bg-yellow-500", change: "+2", changeColor: "text-green-400" },
    { name: "Total Fixtures", value: stats.totalFixtures, icon: Calendar, color: "bg-green-500", change: "+24", changeColor: "text-green-400" },
    { name: "Completed", value: stats.completedResults, icon: CheckCircle, color: "bg-purple-500", change: "+8", changeColor: "text-green-400" },
  ]

  const quickActions = [
    { name: "Create New Season", href: "/admin/seasons", icon: Trophy, color: "bg-indigo-600" },
    { name: "Generate Fixtures", href: "/admin/league", icon: Calendar, color: "bg-green-600" },
    { name: "Approve Results", href: "/admin/results", icon: CheckCircle, color: "bg-purple-600" },
    { name: "Publish News", href: "/admin/news", icon: Award, color: "bg-pink-600" },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white">
        <h1 className="text-2xl font-bold">Welcome back, Admin!</h1>
        <p className="text-white/80 mt-1">Here's what's happening in Nexus Esports League.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <div key={stat.name} className="rounded-xl bg-gray-800 p-6 shadow-lg border border-gray-700">
            <div className="flex items-center justify-between">
              <div className={`rounded-lg ${stat.color} p-3`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <span className={`text-sm font-semibold ${stat.changeColor}`}>{stat.change}</span>
            </div>
            <p className="text-2xl font-bold text-white mt-4">{stat.value}</p>
            <p className="text-sm text-gray-400">{stat.name}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl bg-gray-800 p-6 shadow-lg border border-gray-700">
          <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action) => (
              <button
                key={action.name}
                onClick={() => window.location.href = action.href}
                className={`${action.color} text-white px-4 py-3 rounded-lg text-sm font-medium hover:opacity-90 transition-all`}
              >
                {action.name}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-gray-800 p-6 shadow-lg border border-gray-700">
          <h2 className="text-lg font-semibold text-white mb-4">System Status</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Database</span>
              <span className="text-sm text-green-400 flex items-center">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                Connected
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">API Status</span>
              <span className="text-sm text-green-400 flex items-center">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                Operational
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Last Backup</span>
              <span className="text-sm text-gray-400">Today at 02:00 AM</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}