"use client"

import { useEffect, useState } from "react"
import { Trophy, TrendingUp, TrendingDown } from "lucide-react"

interface LeagueEntry {
  id: string
  playerId: string
  playerName: string
  username: string
  played: number
  wins: number
  draws: number
  losses: number
  goalsFor: number
  goalsAgainst: number
  goalDifference: number
  points: number
}

export default function LeagueTable({ seasonId }: { seasonId: string }) {
  const [entries, setEntries] = useState<LeagueEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchTable() {
      try {
        const response = await fetch(`/api/league/table?seasonId=${seasonId}`)
        const data = await response.json()
        setEntries(data)
      } catch (error) {
        console.error("Error fetching league table:", error)
      } finally {
        setLoading(false)
      }
    }

    if (seasonId) {
      fetchTable()
    }
  }, [seasonId])

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="text-gray-500">Loading league table...</div>
      </div>
    )
  }

  if (entries.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No league data available yet.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white rounded-lg overflow-hidden">
        <thead className="bg-gray-800 text-white">
          <tr>
            <th className="px-4 py-3 text-left">#</th>
            <th className="px-4 py-3 text-left">Player</th>
            <th className="px-4 py-3 text-center">P</th>
            <th className="px-4 py-3 text-center">W</th>
            <th className="px-4 py-3 text-center">D</th>
            <th className="px-4 py-3 text-center">L</th>
            <th className="px-4 py-3 text-center">GF</th>
            <th className="px-4 py-3 text-center">GA</th>
            <th className="px-4 py-3 text-center">GD</th>
            <th className="px-4 py-3 text-center">Pts</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {entries.map((entry, index) => (
            <tr key={entry.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 font-semibold">
                {index === 0 && <Trophy className="inline text-yellow-500 w-5 h-5" />}
                {index === 1 && <Trophy className="inline text-gray-400 w-5 h-5" />}
                {index === 2 && <Trophy className="inline text-amber-600 w-5 h-5" />}
                {index > 2 && index + 1}
              </td>
              <td className="px-4 py-3 font-medium">{entry.username}</td>
              <td className="px-4 py-3 text-center">{entry.played}</td>
              <td className="px-4 py-3 text-center text-green-600">{entry.wins}</td>
              <td className="px-4 py-3 text-center text-yellow-600">{entry.draws}</td>
              <td className="px-4 py-3 text-center text-red-600">{entry.losses}</td>
              <td className="px-4 py-3 text-center">{entry.goalsFor}</td>
              <td className="px-4 py-3 text-center">{entry.goalsAgainst}</td>
              <td className={`px-4 py-3 text-center font-semibold ${entry.goalDifference >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {entry.goalDifference}
              </td>
              <td className="px-4 py-3 text-center font-bold text-blue-600">{entry.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}