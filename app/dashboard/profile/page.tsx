"use client"

import { useSession } from "next-auth/react"
import { useEffect, useState } from "react"
import { Camera, Edit2, Mail, Users, Trophy, Calendar, Award, MapPin, Shield } from "lucide-react"
import Link from "next/link"

interface ProfileData {
  username: string
  class: string
  bio: string
  favoriteClub: string
  preferredFormation: string
  preferredPlaystyle: string
  profilePicture: string
  bannerImage: string
  totalWins: number
  totalDraws: number
  totalLosses: number
  totalPoints: number
  goalsFor: number
  goalsAgainst: number
}

export default function ProfilePage() {
  const { data: session } = useSession()
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchProfile() {
      try {
        const response = await fetch("/api/profile")
        const data = await response.json()
        setProfile(data)
      } catch (error) {
        console.error("Error fetching profile:", error)
      } finally {
        setLoading(false)
      }
    }

    if (session) {
      fetchProfile()
    }
  }, [session])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Loading profile...</div>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* Banner Section */}
      <div className="relative h-48 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 overflow-hidden">
        {profile?.bannerImage && (
          <img src={profile.bannerImage} alt="Banner" className="h-full w-full object-cover" />
        )}
        <Link
          href="/dashboard/profile/edit"
          className="absolute bottom-4 right-4 rounded-full bg-black/50 p-2 text-white hover:bg-black/70 transition-all"
        >
          <Camera size={20} />
        </Link>
      </div>

      {/* Profile Picture */}
      <div className="relative mx-6 -mt-16 flex items-end justify-between">
        <div className="relative">
          <div className="h-28 w-28 rounded-full border-4 border-gray-800 bg-gray-700 overflow-hidden">
            {profile?.profilePicture ? (
              <img src={profile.profilePicture} alt={profile.username} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center bg-gradient-to-r from-indigo-600 to-purple-600 text-3xl text-white">
                {profile?.username?.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <Link
            href="/dashboard/profile/edit"
            className="absolute bottom-0 right-0 rounded-full bg-indigo-600 p-1.5 text-white hover:bg-indigo-700 transition-all"
          >
            <Camera size={14} />
          </Link>
        </div>
      </div>

      {/* Profile Info */}
      <div className="mt-6 px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">{profile?.username}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Mail size={14} className="text-gray-500" />
              <p className="text-gray-400 text-sm">{session?.user?.email}</p>
            </div>
          </div>
          <Link
            href="/dashboard/profile/edit"
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-white text-sm font-medium hover:bg-indigo-700 transition-all"
          >
            <Edit2 size={16} />
            Edit Profile
          </Link>
        </div>

        {profile?.bio && (
          <p className="mt-4 text-gray-300">{profile.bio}</p>
        )}

        {/* Player Details */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <div className="bg-gray-800 rounded-lg p-3 border border-gray-700">
            <p className="text-xs text-gray-500">Class</p>
            <p className="text-sm font-semibold text-white mt-1">{profile?.class || "Not set"}</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-3 border border-gray-700">
            <p className="text-xs text-gray-500">Favorite Club</p>
            <p className="text-sm font-semibold text-white mt-1">{profile?.favoriteClub || "Not set"}</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-3 border border-gray-700">
            <p className="text-xs text-gray-500">Formation</p>
            <p className="text-sm font-semibold text-white mt-1">{profile?.preferredFormation || "Not set"}</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-3 border border-gray-700">
            <p className="text-xs text-gray-500">Playstyle</p>
            <p className="text-sm font-semibold text-white mt-1">{profile?.preferredPlaystyle || "Not set"}</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-3 border border-gray-700">
            <p className="text-xs text-gray-500">Total Points</p>
            <p className="text-sm font-semibold text-indigo-400 mt-1">{profile?.totalPoints || 0}</p>
          </div>
        </div>

        {/* Statistics Section */}
        <div className="mt-8">
          <h2 className="text-xl font-bold text-white mb-4">Statistics</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <div className="bg-green-500/10 rounded-lg p-4 text-center border border-green-500/20">
              <p className="text-2xl font-bold text-green-400">{profile?.totalWins || 0}</p>
              <p className="text-xs text-gray-400 mt-1">Wins</p>
            </div>
            <div className="bg-yellow-500/10 rounded-lg p-4 text-center border border-yellow-500/20">
              <p className="text-2xl font-bold text-yellow-400">{profile?.totalDraws || 0}</p>
              <p className="text-xs text-gray-400 mt-1">Draws</p>
            </div>
            <div className="bg-red-500/10 rounded-lg p-4 text-center border border-red-500/20">
              <p className="text-2xl font-bold text-red-400">{profile?.totalLosses || 0}</p>
              <p className="text-xs text-gray-400 mt-1">Losses</p>
            </div>
            <div className="bg-blue-500/10 rounded-lg p-4 text-center border border-blue-500/20">
              <p className="text-2xl font-bold text-blue-400">{profile?.goalsFor || 0}</p>
              <p className="text-xs text-gray-400 mt-1">Goals For</p>
            </div>
            <div className="bg-purple-500/10 rounded-lg p-4 text-center border border-purple-500/20">
              <p className="text-2xl font-bold text-purple-400">{profile?.goalsAgainst || 0}</p>
              <p className="text-xs text-gray-400 mt-1">Goals Against</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}