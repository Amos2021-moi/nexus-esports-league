"use client"

import { useEffect, useState } from "react"
import LeagueTable from "@/components/league/LeagueTable"

interface Season {
  id: string
  name: string
  isActive: boolean
  status: string
}

export default function StandingsPage() {
  const [seasons, setSeasons] = useState<Season[]>([])
  const [selectedSeason, setSelectedSeason] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    async function fetchSeasons() {
      try {
        const response = await fetch("/api/seasons")
        const data = await response.json()
        const seasonsArray = Array.isArray(data) ? data : []
        setSeasons(seasonsArray)
        const activeSeason = seasonsArray.find((s: Season) => s.isActive)
        if (activeSeason) {
          setSelectedSeason(activeSeason.id)
        } else if (seasonsArray.length > 0) {
          setSelectedSeason(seasonsArray[0].id)
        }
      } catch (error) {
        console.error("Error fetching seasons:", error)
        setSeasons([])
      } finally {
        setLoading(false)
      }
    }

    fetchSeasons()
  }, [])

  const createSeason = async () => {
    setCreating(true)
    try {
      const response = await fetch("/api/seasons/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `Season ${seasons.length + 1} - ${new Date().getFullYear()}`,
          startDate: new Date().toISOString(),
          endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
        }),
      })
      if (response.ok) {
        window.location.reload()
      } else {
        alert("Failed to create season")
      }
    } catch (error) {
      console.error("Error creating season:", error)
      alert("Error creating season")
    } finally {
      setCreating(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="text-gray-500">Loading...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">League Standings</h1>
          <p className="text-gray-600">Premier League style rankings</p>
        </div>
        <button
          onClick={createSeason}
          disabled={creating}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
        >
          {creating ? "Creating..." : "+ Create New Season"}
        </button>
      </div>

      {seasons.length > 0 && (
        <div className="flex gap-4 items-center">
          <label className="text-sm font-medium text-gray-700">Select Season:</label>
          <select
            value={selectedSeason}
            onChange={(e) => setSelectedSeason(e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2"
          >
            {seasons.map((season) => (
              <option key={season.id} value={season.id}>
                {season.name} {season.isActive && "(Active)"}
              </option>
            ))}
          </select>
        </div>
      )}

      {selectedSeason ? (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <LeagueTable seasonId={selectedSeason} />
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
          No seasons available. Click "Create New Season" to get started.
        </div>
      )}

      <div className="bg-blue-50 rounded-lg p-4 text-sm text-gray-600">
        <p className="font-semibold mb-2">League Rules:</p>
        <ul className="list-disc list-inside space-y-1">
          <li>Win = 3 points</li>
          <li>Draw = 1 point</li>
          <li>Loss = 0 points</li>
          <li>Ranking by: Points → Goal Difference → Goals Scored</li>
        </ul>
      </div>
    </div>
  )
}