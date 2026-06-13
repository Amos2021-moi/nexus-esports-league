import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Only fetch fixtures where user is either home or away player
    const fixtures = await prisma.fixture.findMany({
      where: {
        OR: [
          { homePlayerId: session.user.id },
          { awayPlayerId: session.user.id }
        ]
      },
      include: {
        homePlayer: {
          select: {
            name: true,
            profile: { select: { username: true } }
          }
        },
        awayPlayer: {
          select: {
            name: true,
            profile: { select: { username: true } }
          }
        },
        result: {
          select: { approved: true }
        }
      },
      orderBy: { scheduledDate: 'asc' },
      take: 20 // Limit to 20 fixtures
    })

    return NextResponse.json(fixtures)
  } catch (error) {
    console.error("Error fetching fixtures:", error)
    return NextResponse.json([])
  }
}