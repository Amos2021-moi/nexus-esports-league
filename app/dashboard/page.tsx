"use client"

import { useSession } from "next-auth/react"
import { Trophy, Users, Calendar, Award, TrendingUp, Clock, CheckCircle } from "lucide-react"

export default function DashboardPage() {
  const { data: session } = useSession()

  const stats = [
    { name: "Matches Played", value: "0", icon: Calendar, color: "bg-blue-500", change: "This season" },
    { name: "Win Rate", value: "0%", icon: TrendingUp, color: "bg-green-500", change: "0 wins" },
    { name: "Current Rank", value: "-", icon: Trophy, color: "bg-yellow-500", change: "League position" },
    { name: "Achievements", value: "0", icon: Award, color: "bg-purple-500", change: "Unlocked" },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white">
        <h1 className="text-2xl font-bold">Welcome back, {session?.user?.name}! 👋</h1>
        <p className="text-white/80 mt-1">Ready for your next match? Check your fixtures below.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-gray-800 rounded-xl p-5 border border-gray-700 hover:border-gray-600 transition-all">
            <div className="flex items-center justify-between">
              <div className={`rounded-lg ${stat.color} p-2.5`}>
                <stat.icon className="h-5 w-5 text-white" />
              </div>
              <span className="text-2xl font-bold text-white">{stat.value}</span>
            </div>
            <p className="text-sm font-medium text-gray-300 mt-2">{stat.name}</p>
            <p className="text-xs text-gray-500 mt-1">{stat.change}</p>
          </div>
        ))}
      </div>

      {/* Upcoming Fixtures */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-xl border border-gray-700">
          <div className="flex items-center justify-between p-5 border-b border-gray-700">
            <h2 className="text-lg font-semibold text-white">Upcoming Fixtures</h2>
            <Clock size={18} className="text-gray-400" />
          </div>
          <div className="p-8 text-center">
            <Calendar className="h-12 w-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">No upcoming fixtures</p>
            <p className="text-xs text-gray-500 mt-1">Fixtures will appear once generated</p>
          </div>
        </div>

        {/* Recent Results */}
        <div className="bg-gray-800 rounded-xl border border-gray-700">
          <div className="flex items-center justify-between p-5 border-b border-gray-700">
            <h2 className="text-lg font-semibold text-white">Recent Results</h2>
            <CheckCircle size={18} className="text-gray-400" />
          </div>
          <div className="p-8 text-center">
            <Trophy className="h-12 w-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">No results yet</p>
            <p className="text-xs text-gray-500 mt-1">Results will appear after matches</p>
          </div>
        </div>
      </div>

      {/* League Table Preview */}
      <div className="bg-gray-800 rounded-xl border border-gray-700">
        <div className="flex items-center justify-between p-5 border-b border-gray-700">
          <h2 className="text-lg font-semibold text-white">League Standings</h2>
          <Trophy size={18} className="text-yellow-500" />
        </div>
        <div className="p-8 text-center">
          <Users className="h-12 w-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No standings available</p>
          <p className="text-xs text-gray-500 mt-1">Standings will appear after matches are played</p>
        </div>
      </div>
    </div>
  )
}