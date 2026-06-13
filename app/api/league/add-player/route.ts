import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { seasonId, playerId } = await request.json()

    // Check if player already in season
    const existing = await prisma.leagueEntry.findUnique({
      where: {
        seasonId_playerId: {
          seasonId,
          playerId
        }
      }
    })

    if (existing) {
      return NextResponse.json({ error: "Player already in season" }, { status: 400 })
    }

    // Add player to season
    const entry = await prisma.leagueEntry.create({
      data: {
        seasonId,
        playerId,
        played: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDifference: 0,
        points: 0
      }
    })

    return NextResponse.json(entry)
  } catch (error) {
    console.error("Error adding player:", error)
    return NextResponse.json({ error: "Failed to add player" }, { status: 500 })
  }
}