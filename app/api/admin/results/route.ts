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

    const results = await prisma.result.findMany({
      include: {
        fixture: {
          include: {
            homePlayer: true,
            awayPlayer: true
          }
        },
        user: true
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(results)
  } catch (error) {
    console.error("Error:", error)
    return NextResponse.json([])
  }
}