"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import toast from "react-hot-toast"

interface Fixture {
  id: string
  homePlayer: { 
    name: string
    email: string
    profile: { username: string } | null 
  }
  awayPlayer: { 
    name: string
    email: string
    profile: { username: string } | null 
  }
  scheduledDate: string
}

// Loading Skeleton Component
function LoadingSkeleton() {
  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="animate-pulse">
        <div className="h-8 w-48 bg-gray-700 rounded mb-6"></div>
        <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
          <div className="text-center mb-6">
            <div className="h-7 w-48 bg-gray-700 rounded mx-auto mb-2"></div>
            <div className="h-4 w-32 bg-gray-700 rounded mx-auto"></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="h-24 bg-gray-700 rounded"></div>
            <div className="h-24 bg-gray-700 rounded"></div>
          </div>
          <div className="mt-6">
            <div className="h-12 bg-gray-700 rounded"></div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function SubmitResultPage() {
  const { fixtureId } = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  const [fixture, setFixture] = useState<Fixture | null>(null)
  const [homeScore, setHomeScore] = useState("")
  const [awayScore, setAwayScore] = useState("")
  const [evidence, setEvidence] = useState<File | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  // Keep database awake
  useEffect(() => {
    fetch("/api/keep-alive").catch(console.error)
  }, [])

  useEffect(() => {
    if (fixtureId) {
      fetchFixture()
    }
  }, [fixtureId])

  async function fetchFixture() {
    try {
      setLoading(true)
      const res = await fetch(`/api/fixtures/${fixtureId}`)
      
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`)
      }
      
      const data = await res.json()
      
      if (data.error) {
        throw new Error(data.error)
      }
      
      setFixture(data)
    } catch (err) {
      console.error("Fetch error:", err)
      setError(err instanceof Error ? err.message : "Failed to load fixture")
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    
    if (!homeScore || !awayScore) {
     toast.error("Please enter both scores")
      return
    }
    
    if (!evidence) {
      alert("Please upload evidence screenshot")
      return
    }

    setSubmitting(true)
    setError("")

    const formData = new FormData()
    formData.append("homeScore", homeScore)
    formData.append("awayScore", awayScore)
    formData.append("evidence", evidence)

    try {
      const res = await fetch(`/api/results/submit/${fixtureId}`, {
        method: "POST",
        body: formData,
      })

      const data = await res.json()

      if (res.ok) {
        toast.success("Result submitted! Waiting for admin approval.")
        router.push("/dashboard/fixtures")
      } else {
        alert(data.error || "Failed to submit result")
      }
    } catch (err) {
      console.error("Submit error:", err)
      alert("Network error. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  // Show loading skeleton
  if (loading) {
    return <LoadingSkeleton />
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="text-red-400">{error}</div>
        <button
          onClick={() => router.back()}
          className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-all"
        >
          Go Back
        </button>
      </div>
    )
  }

  if (!fixture) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="text-gray-400">Fixture not found</div>
        <button
          onClick={() => router.push("/dashboard/fixtures")}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all"
        >
          View All Fixtures
        </button>
      </div>
    )
  }

  // Safe access to player names with fallbacks
  const homeName = fixture.homePlayer?.profile?.username || 
                   fixture.homePlayer?.name || 
                   "Home Player"
  
  const awayName = fixture.awayPlayer?.profile?.username || 
                   fixture.awayPlayer?.name || 
                   "Away Player"

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold text-white mb-6">Submit Match Result</h1>
      
      <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
        <div className="text-center mb-6">
          <p className="text-xl font-semibold text-white">
            {homeName} vs {awayName}
          </p>
          <p className="text-sm text-gray-400 mt-2">
            {new Date(fixture.scheduledDate).toLocaleDateString()}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                {homeName} Score
              </label>
              <input
                type="number"
                value={homeScore}
                onChange={(e) => setHomeScore(e.target.value)}
                required
                min="0"
                className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-white text-center text-2xl focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                {awayName} Score
              </label>
              <input
                type="number"
                value={awayScore}
                onChange={(e) => setAwayScore(e.target.value)}
                required
                min="0"
                className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-white text-center text-2xl focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Evidence Screenshot
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setEvidence(e.target.files?.[0] || null)}
              required
              className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700 cursor-pointer"
            />
            <p className="text-xs text-gray-500 mt-1">
              Upload a screenshot of the match result as evidence
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? "Submitting..." : "Submit Result"}
          </button>
        </form>
      </div>
    </div>
  )
}