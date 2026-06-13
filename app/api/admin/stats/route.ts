import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const [totalPlayers, activeSeasons, totalFixtures, completedResults] = await Promise.all([
      prisma.user.count({ where: { role: "PLAYER" } }),
      prisma.season.count({ where: { isActive: true } }),
      prisma.fixture.count(),
      prisma.result.count({ where: { approved: true } })
    ])

    return NextResponse.json({
      totalPlayers,
      activeSeasons,
      totalFixtures,
      completedResults
    })
  } catch (error) {
    console.error("Error fetching stats:", error)
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 })
  }
}