import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ fixtureId: string }> }
) {
  try {
    const { fixtureId } = await params
    
    const fixture = await prisma.fixture.findUnique({
      where: { id: fixtureId },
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
        }
      }
    })

    if (!fixture) {
      return NextResponse.json({ error: "Fixture not found" }, { status: 404 })
    }

    return NextResponse.json(fixture)
  } catch (error) {
    console.error("Error:", error)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}