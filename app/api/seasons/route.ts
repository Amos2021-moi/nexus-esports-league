import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const seasons = await prisma.season.findMany({
      orderBy: { createdAt: 'desc' }
    })
    return NextResponse.json(seasons || [])
  } catch (error) {
    console.error("Error fetching seasons:", error)
    return NextResponse.json([])
  }
}