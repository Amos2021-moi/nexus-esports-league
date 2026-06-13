"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { Calendar, CheckCircle, Clock, Trophy } from "lucide-react"
import { SkeletonCard } from "@/components/ui/Skeleton"
import EmptyState from "@/components/ui/EmptyState"
import toast from "react-hot-toast"

interface Fixture {
  id: string
  homePlayer: { 
    name: string
    profile: { username: string } | null 
  }
  awayPlayer: { 
    name: string
    profile: { username: string } | null 
  }
  homeScore: number | null
  awayScore: number | null
  scheduledDate: string
  result: { approved: boolean } | null
}

export default function FixturesPage() {
  const { data: session } = useSession()
  const [fixtures, setFixtures] = useState<Fixture[]>([])
  const [loading, setLoading] = useState(true)

  // Keep database awake on page load
  useEffect(() => {
    fetch("/api/keep-alive").catch(console.error)
  }, [])

  useEffect(() => {
    fetchFixtures()
  }, [])

  async function fetchFixtures() {
    try {
      const response = await fetch("/api/fixtures")
      if (!response.ok) throw new Error("Failed to fetch fixtures")
      const data = await response.json()
      setFixtures(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error("Error fetching fixtures:", error)
      toast.error("Failed to load fixtures")
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">My Fixtures</h1>
          <p className="text-gray-400 mt-1">Loading your matches...</p>
        </div>
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    )
  }

  if (fixtures.length === 0) {
    return (
      <EmptyState
        title="No Fixtures Yet"
        message="Fixtures will appear here once the admin generates them."
        icon={<Trophy className="h-16 w-16 text-gray-600 mx-auto mb-4" />}
      />
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">My Fixtures</h1>
        <p className="text-gray-400 mt-1">Your upcoming and past matches</p>
      </div>

      <div className="grid gap-4">
        {fixtures.map((fixture) => {
          const homeName = fixture.homePlayer?.profile?.username || fixture.homePlayer?.name || "Home"
          const awayName = fixture.awayPlayer?.profile?.username || fixture.awayPlayer?.name || "Away"
          const hasResult = fixture.homeScore !== null
          const isApproved = fixture.result?.approved === true
          
          return (
            <div key={fixture.id} className="bg-gray-800 rounded-xl border border-gray-700 p-6 hover:border-gray-600 transition-all">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex-1 text-center">
                  <p className="font-semibold text-white">{homeName}</p>
                </div>
                
                <div className="px-4">
                  {hasResult ? (
                    <span className="text-2xl font-bold text-white">
                      {fixture.homeScore} - {fixture.awayScore}
                    </span>
                  ) : (
                    <span className="text-gray-500 text-lg">vs</span>
                  )}
                </div>
                
                <div className="flex-1 text-center">
                  <p className="font-semibold text-white">{awayName}</p>
                </div>
                
                <div className="flex items-center gap-3">
                  {hasResult ? (
                    isApproved ? (
                      <div className="flex items-center gap-1 text-green-500">
                        <CheckCircle size={20} />
                        <span className="text-xs hidden sm:inline">Approved</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-yellow-500">
                        <Clock size={20} />
                        <span className="text-xs hidden sm:inline">Pending</span>
                      </div>
                    )
                  ) : (
                    <Calendar className="text-blue-500" size={20} />
                  )}
                  
                  {!hasResult && (
                    <Link
                      href={`/dashboard/results/submit/${fixture.id}`}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700 transition-all transform hover:scale-105"
                    >
                      Submit Result
                    </Link>
                  )}
                </div>
              </div>
              
              <div className="text-center mt-4 text-sm text-gray-500">
                {new Date(fixture.scheduledDate).toLocaleDateString(undefined, {
                  weekday: 'short',
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}