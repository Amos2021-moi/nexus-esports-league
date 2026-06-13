import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const seasonId = searchParams.get("seasonId")

    if (!seasonId) {
      return NextResponse.json([])
    }

    const entries = await prisma.leagueEntry.findMany({
      where: { seasonId },
      include: {
        player: { include: { profile: true } }
      },
      orderBy: { points: 'desc' }
    })

    return NextResponse.json(entries)
  } catch (error) {
    console.error("Error:", error)
    return NextResponse.json([])
  }
}