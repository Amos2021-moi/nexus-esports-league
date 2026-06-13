import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ fixtureId: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { fixtureId } = await params

    // Check if fixture exists
    const fixture = await prisma.fixture.findUnique({
      where: { id: fixtureId }
    })

    if (!fixture) {
      return NextResponse.json({ error: "Fixture not found" }, { status: 404 })
    }

    // Check if user is part of this fixture
    if (fixture.homePlayerId !== session.user.id && fixture.awayPlayerId !== session.user.id) {
      return NextResponse.json({ error: "You are not part of this fixture" }, { status: 403 })
    }

    // Check if result already exists
    const existingResult = await prisma.result.findUnique({
      where: { fixtureId: fixtureId }
    })

    if (existingResult) {
      return NextResponse.json({ error: "Result already submitted" }, { status: 400 })
    }

    // Parse form data
    const formData = await request.formData()
    const homeScore = parseInt(formData.get("homeScore") as string)
    const awayScore = parseInt(formData.get("awayScore") as string)
    const evidenceFile = formData.get("evidence") as File

    if (isNaN(homeScore) || isNaN(awayScore)) {
      return NextResponse.json({ error: "Invalid scores" }, { status: 400 })
    }

    // Convert image to base64
    let evidenceImage = null
    if (evidenceFile && evidenceFile.size > 0) {
      const bytes = await evidenceFile.arrayBuffer()
      const buffer = Buffer.from(bytes)
      evidenceImage = buffer.toString("base64")
    }

    // Create result (without winner field)
    const result = await prisma.result.create({
      data: {
        fixtureId: fixtureId,
        homeScore,
        awayScore,
        evidenceImage: evidenceImage,
        submittedBy: session.user.id,
        approved: false
      }
    })

    return NextResponse.json({ 
      success: true, 
      message: "Result submitted! Waiting for admin approval.",
      result 
    })
  } catch (error) {
    console.error("Error submitting result:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to submit" },
      { status: 500 }
    )
  }
}