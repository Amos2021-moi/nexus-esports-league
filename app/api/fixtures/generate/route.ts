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
    
    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const { seasonId } = await request.json()
    
    if (!seasonId) {
      return NextResponse.json({ error: "Season ID required" }, { status: 400 })
    }

    // Get all league entries for this season
    const entries = await prisma.leagueEntry.findMany({
      where: { seasonId },
      select: { playerId: true }
    })

    const players = entries.map(e => e.playerId)
    
    if (players.length < 2) {
      return NextResponse.json({ error: "Need at least 2 players in the season" }, { status: 400 })
    }

    // First, get all fixture IDs for this season
    const existingFixtures = await prisma.fixture.findMany({
      where: { seasonId },
      select: { id: true }
    })
    
    const fixtureIds = existingFixtures.map(f => f.id)
    
    // Delete results linked to these fixtures first
    if (fixtureIds.length > 0) {
      await prisma.result.deleteMany({
        where: { fixtureId: { in: fixtureIds } }
      })
    }
    
    // Delete existing fixtures for this season
    await prisma.fixture.deleteMany({
      where: { seasonId }
    })

    // Generate new fixtures
    const fixtures = []
    const totalPlayers = players.length
    
    for (let i = 0; i < totalPlayers; i++) {
      for (let j = i + 1; j < totalPlayers; j++) {
        // Home fixture
        fixtures.push({
          seasonId,
          homePlayerId: players[i],
          awayPlayerId: players[j],
          scheduledDate: new Date(),
        })
        // Away fixture
        fixtures.push({
          seasonId,
          homePlayerId: players[j],
          awayPlayerId: players[i],
          scheduledDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        })
      }
    }

    // Create new fixtures
    const created = await prisma.fixture.createMany({
      data: fixtures
    })

    return NextResponse.json({ 
      success: true, 
      count: created.count,
      message: `Successfully generated ${created.count} fixtures`
    })
  } catch (error) {
    console.error("Error generating fixtures:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate fixtures" },
      { status: 500 }
    )
  }
}