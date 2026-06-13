"use client"

import { useEffect, useState } from "react"

interface PendingResult {
  id: string
  homeScore: number
  awayScore: number
  evidenceImage: string
  submittedBy: string
  approved: boolean
  fixture: {
    id: string
    homePlayer: { name: string; email: string }
    awayPlayer: { name: string; email: string }
  }
  user: { name: string; email: string }
}

export default function AdminResultsPage() {
  const [results, setResults] = useState<PendingResult[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchResults()
  }, [])

  async function fetchResults() {
    const res = await fetch("/api/admin/results")
    const data = await res.json()
    setResults(Array.isArray(data) ? data : [])
    setLoading(false)
  }

  async function approveResult(resultId: string) {
    const res = await fetch("/api/admin/results/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resultId })
    })
    if (res.ok) {
      alert("Result approved! League table updated.")
      fetchResults()
    } else {
      alert("Failed to approve")
    }
  }

  async function rejectResult(resultId: string) {
    const res = await fetch("/api/admin/results/reject", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resultId })
    })
    if (res.ok) {
      alert("Result rejected")
      fetchResults()
    } else {
      alert("Failed to reject")
    }
  }

  const pendingResults = results.filter(r => !r.approved)
  const approvedResults = results.filter(r => r.approved)

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Result Approvals</h1>

      {/* Pending Results */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Pending Approval ({pendingResults.length})</h2>
        {pendingResults.length === 0 ? (
          <div className="bg-white rounded-lg p-8 text-center text-gray-500">
            No pending results
          </div>
        ) : (
          <div className="space-y-4">
            {pendingResults.map((result) => (
              <div key={result.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold text-lg">
                      {result.fixture.homePlayer.name} vs {result.fixture.awayPlayer.name}
                    </p>
                    <p className="text-2xl font-bold my-2">
                      {result.homeScore} - {result.awayScore}
                    </p>
                    <p className="text-sm text-gray-500">
                      Submitted by: {result.user.name || result.user.email}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => approveResult(result.id)}
                      className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => rejectResult(result.id)}
                      className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                    >
                      Reject
                    </button>
                  </div>
                </div>
                {result.evidenceImage && (
                  <div className="mt-4">
                    <p className="text-sm font-medium mb-2">Evidence:</p>
                    <img 
                      src={`data:image/png;base64,${result.evidenceImage}`}
                      alt="Evidence"
                      className="max-h-48 rounded border"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Approved Results */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Approved Results ({approvedResults.length})</h2>
        {approvedResults.length === 0 ? (
          <div className="bg-white rounded-lg p-8 text-center text-gray-500">
            No approved results yet
          </div>
        ) : (
          <div className="space-y-2">
            {approvedResults.map((result) => (
              <div key={result.id} className="bg-gray-50 rounded-lg p-4">
                <p>
                  {result.fixture.homePlayer.name} {result.homeScore} - {result.awayScore} {result.fixture.awayPlayer.name}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}